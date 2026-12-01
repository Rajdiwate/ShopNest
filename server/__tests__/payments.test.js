// Order payments end to end against a real MongoDB (the ecommerce_test database, wiped before and
// after), with the Razorpay SDK replaced by a fake. Needs MONGODB_URI (from .env) and a running
// database: `npm test`.
import "dotenv/config"
import crypto from "node:crypto"
import { afterAll, beforeAll, beforeEach, describe, expect, jest, test } from "@jest/globals"
import mongoose from "mongoose"
import request from "supertest"

const KEY_ID = "rzp_test_key"
const KEY_SECRET = "rzp_test_secret"
process.env.RAZORPAY_KEY_ID = KEY_ID
process.env.RAZORPAY_KEY_SECRET = KEY_SECRET

const razorpay = { create: jest.fn(), fetch: jest.fn(), fetchPayments: jest.fn() }
jest.unstable_mockModule("razorpay", () => ({
    default: class {
        orders = {
            create: (...args) => razorpay.create(...args),
            fetch: (...args) => razorpay.fetch(...args),
            fetchPayments: (...args) => razorpay.fetchPayments(...args),
        }
    },
}))

const { app } = await import("../app.js")
const { User } = await import("../models/user.models.js")
const { Product } = await import("../models/product.models.js")

const shippingInfo = { address: "12 MG Road", city: "Pune", state: "Maharashtra", country: "India", pinCode: 411001, phoneNo: 9876543210 }
// ₹1,200 item: 18% GST (₹216), free shipping from ₹1,000, so ₹1,416 = 141600 paise.
const PRICE = 1200
const TOTAL_PAISE = 141600

const sign = (razorpayOrderId, paymentId, secret = KEY_SECRET) =>
    crypto.createHmac("sha256", secret).update(`${razorpayOrderId}|${paymentId}`).digest("hex")

const signIn = async (email, password) => {
    const agent = request.agent(app)
    await agent.post("/api/login").send({ email, password }).expect(200)
    return agent
}

let admin, shopper, stranger, product

const placeOrder = (paymentMethod, extra = {}) =>
    shopper.post("/api/order/new").send({ shippingInfo, orderItems: [{ product: product._id, quantity: 1 }], paymentMethod, ...extra })

const setStatus = (orderId, status) => admin.put(`/api/admin/order/${orderId}`).send({ status })

beforeAll(async () => {
    await mongoose.connect(process.env.MONGODB_URI, { dbName: "ecommerce_test" })
    await mongoose.connection.dropDatabase()
    const adminUser = await User.create({ name: "Admin", email: "admin@test.dev", password: "Admin@12345", role: "admin" })
    await User.create({ name: "Shopper", email: "shopper@test.dev", password: "Shopper@12345" })
    await User.create({ name: "Stranger", email: "stranger@test.dev", password: "Stranger@12345" })
    product = await Product.create({
        name: "Desk lamp", description: "A lamp", price: PRICE, category: "Home", stock: 50,
        images: [{ public_id: "lamp", url: "https://example.com/lamp.jpg" }], user: adminUser._id,
    })
    admin = await signIn("admin@test.dev", "Admin@12345")
    shopper = await signIn("shopper@test.dev", "Shopper@12345")
    stranger = await signIn("stranger@test.dev", "Stranger@12345")
})

afterAll(async () => {
    await mongoose.connection.dropDatabase()
    await mongoose.disconnect()
})

let razorpayOrders = 0
beforeEach(() => {
    razorpay.create.mockImplementation(async (body) => ({ id: `order_test_${++razorpayOrders}`, status: "created", ...body }))
    razorpay.fetch.mockResolvedValue({ status: "created" })
    razorpay.fetchPayments.mockResolvedValue({ items: [] })
})

describe("online payment (Razorpay)", () => {
    test("checkout offers it when the keys are set", async () => {
        const res = await request(app).get("/api/payment/config").expect(200)
        expect(res.body.razorpay).toEqual({ enabled: true })
    })

    test("an order waits for payment, and only a valid signature from its owner marks it paid", async () => {
        const res = await placeOrder("razorpay").expect(201)
        const { order, payment } = res.body
        expect(order.paymentInfo).toMatchObject({ method: "razorpay", status: "Awaiting payment" })
        expect(order.paidAt).toBeUndefined()
        expect(payment).toEqual({ keyId: KEY_ID, razorpayOrderId: order.paymentInfo.razorpayOrderId, amount: TOTAL_PAISE, currency: "INR" })
        expect(razorpay.create).toHaveBeenCalledWith(expect.objectContaining({ amount: TOTAL_PAISE, currency: "INR", receipt: order._id }))
        expect(JSON.stringify(res.body)).not.toContain(KEY_SECRET)

        const verify = (agent, body) => agent.post(`/api/order/${order._id}/pay/verify`).send(body)
        const rzpOrder = payment.razorpayOrderId

        await verify(shopper, { razorpay_order_id: rzpOrder, razorpay_payment_id: "pay_1", razorpay_signature: "forged" }).expect(400)
        await verify(shopper, { razorpay_order_id: rzpOrder, razorpay_payment_id: "pay_1", razorpay_signature: sign(rzpOrder, "pay_1", "wrong-secret") }).expect(400)
        // A real signature, but for another Razorpay order.
        await verify(shopper, { razorpay_order_id: "order_other", razorpay_payment_id: "pay_1", razorpay_signature: sign("order_other", "pay_1") }).expect(400)
        await verify(stranger, { razorpay_order_id: rzpOrder, razorpay_payment_id: "pay_1", razorpay_signature: sign(rzpOrder, "pay_1") }).expect(404)

        const blocked = await setStatus(order._id, "Shipped").expect(400)
        expect(blocked.body.message).toMatch(/waiting for its online payment/)

        const paid = await verify(shopper, { razorpay_order_id: rzpOrder, razorpay_payment_id: "pay_1", razorpay_signature: sign(rzpOrder, "pay_1") }).expect(200)
        expect(paid.body.order.paymentInfo).toMatchObject({ status: "Paid", id: "pay_1", razorpayOrderId: rzpOrder })
        expect(paid.body.order.paidAt).toBeTruthy()

        // Confirming twice is harmless.
        await verify(shopper, { razorpay_order_id: rzpOrder, razorpay_payment_id: "pay_1", razorpay_signature: sign(rzpOrder, "pay_1") }).expect(200)
        await setStatus(order._id, "Shipped").expect(200)
    })

    test("paying later reuses the same Razorpay order", async () => {
        const { order, payment } = (await placeOrder("razorpay").expect(201)).body
        razorpay.create.mockClear()

        const again = await shopper.post(`/api/order/${order._id}/pay`).expect(200)
        expect(again.body.payment).toEqual(payment)
        expect(razorpay.create).not.toHaveBeenCalled()
        await stranger.post(`/api/order/${order._id}/pay`).expect(404)
    })

    test("a payment Razorpay captured is picked up even if the browser never confirmed it", async () => {
        const { order } = (await placeOrder("razorpay").expect(201)).body
        razorpay.fetch.mockResolvedValue({ status: "paid" })
        razorpay.fetchPayments.mockResolvedValue({ items: [{ id: "pay_failed", status: "failed" }, { id: "pay_late", status: "captured" }] })

        const res = await shopper.get(`/api/order/${order._id}`).expect(200)
        expect(res.body.order.paymentInfo).toMatchObject({ status: "Paid", id: "pay_late" })
        expect(razorpay.fetch).toHaveBeenCalledWith(order.paymentInfo.razorpayOrderId)

        const pay = await shopper.post(`/api/order/${order._id}/pay`).expect(200)
        expect(pay.body.payment).toBeUndefined()
    })

    test("if Razorpay refuses, no order is left behind", async () => {
        razorpay.create.mockRejectedValue({ statusCode: 401, error: { description: "Authentication failed" } })
        const before = (await shopper.get("/api/orders/me")).body.orders.length

        const res = await placeOrder("razorpay").expect(502)
        expect(res.body.message).toMatch(/Authentication failed/)
        expect((await shopper.get("/api/orders/me")).body.orders).toHaveLength(before)
    })

    test("revenue leaves out orders that were never paid", async () => {
        const { orders, totalAmount } = (await admin.get("/api/admin/orders").expect(200)).body
        const counted = orders.filter((o) => o.paymentInfo.status !== "Awaiting payment")
        expect(counted.length).toBeLessThan(orders.length)
        expect(totalAmount).toBe(counted.reduce((sum, o) => sum + o.totalPrice, 0))
    })

    test("without keys, only cash on delivery is offered", async () => {
        delete process.env.RAZORPAY_KEY_ID
        try {
            expect((await request(app).get("/api/payment/config")).body.razorpay).toEqual({ enabled: false })
            const res = await placeOrder("razorpay").expect(400)
            expect(res.body.message).toMatch(/Choose cash on delivery/)
        } finally {
            process.env.RAZORPAY_KEY_ID = KEY_ID
        }
    })
})

describe("cash on delivery", () => {
    test("is pending until the order is delivered, then paid", async () => {
        const { order, payment } = (await placeOrder("cod").expect(201)).body
        expect(payment).toBeUndefined()
        expect(order.paymentInfo).toMatchObject({ method: "cod", status: "Pending" })

        await setStatus(order._id, "Shipped").expect(200)
        const delivered = await setStatus(order._id, "Delivered").expect(200)
        expect(delivered.body.order.paymentInfo.status).toBe("Paid")
        expect(delivered.body.order.paidAt).toBeTruthy()
    })

    test("the browser can't mark its own order paid", async () => {
        const { order } = (await placeOrder("cod", { paymentInfo: { id: "x", status: "Paid" } }).expect(201)).body
        expect(order.paymentInfo.status).toBe("Pending")
        await shopper.post(`/api/order/${order._id}/pay/verify`).send({}).expect(400)
    })

    test("an unknown payment method is refused", async () => {
        await placeOrder("card").expect(400)
    })
})
