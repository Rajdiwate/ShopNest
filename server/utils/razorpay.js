import crypto from "node:crypto"
import Razorpay from "razorpay"

// Online payments through Razorpay. Put the test (or live) keys from the Razorpay dashboard in
// .env as RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET. Without them only cash on delivery is offered.

export const razorpayEnabled = () => Boolean(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET)

let client
const razorpay = () => {
    client ??= new Razorpay({ key_id: process.env.RAZORPAY_KEY_ID, key_secret: process.env.RAZORPAY_KEY_SECRET })
    return client
}

/** Razorpay works in paise. */
export const toPaise = (rupees) => Math.round(rupees * 100)

/** The Razorpay order that the shopper's payment goes into, for the full order total. */
export const createRazorpayOrder = (order) => razorpay().orders.create({
    amount: toPaise(order.totalPrice),
    currency: "INR",
    receipt: order._id.toString(),
    notes: { orderId: order._id.toString() },
})

/** What the browser needs to open Razorpay Checkout. The key id is public; the secret stays here. */
export const checkoutDetails = (order) => ({
    keyId: process.env.RAZORPAY_KEY_ID,
    razorpayOrderId: order.paymentInfo.razorpayOrderId,
    amount: toPaise(order.totalPrice),
    currency: "INR",
})

/**
 * Checkout returns razorpay_signature = HMAC-SHA256("<razorpay order id>|<payment id>", key secret).
 * A valid signature proves Razorpay accepted that payment for that order.
 */
export const isValidPaymentSignature = ({ razorpayOrderId, paymentId, signature }, secret = process.env.RAZORPAY_KEY_SECRET) => {
    if (!razorpayOrderId || !paymentId || typeof signature !== "string" || !secret) return false
    const expected = Buffer.from(crypto.createHmac("sha256", secret).update(`${razorpayOrderId}|${paymentId}`).digest("hex"))
    const given = Buffer.from(signature)
    return given.length === expected.length && crypto.timingSafeEqual(given, expected)
}

/** A readable message from a Razorpay API error ({ error: { description } }) or any other error. */
export const razorpayErrorMessage = (error) => error?.error?.description || error?.message || "Razorpay did not respond"

/**
 * Marks an order paid if Razorpay already holds a captured payment for it. This covers a shopper
 * who paid but closed the page before the browser confirmed. Errors are logged, not thrown: the
 * order just stays "Awaiting payment" until the next check.
 */
export const syncOnlinePayment = async (order) => {
    if (!order.isAwaitingPayment() || !order.paymentInfo.razorpayOrderId || !razorpayEnabled()) return order
    try {
        const razorpayOrder = await razorpay().orders.fetch(order.paymentInfo.razorpayOrderId)
        if (razorpayOrder.status !== "paid") return order
        const { items = [] } = await razorpay().orders.fetchPayments(order.paymentInfo.razorpayOrderId)
        const payment = items.find((p) => p.status === "captured")
        if (payment) {
            order.markPaid(payment.id)
            await order.save({ validateBeforeSave: false })
        }
    } catch (error) {
        console.error(`Could not check the Razorpay payment for order ${order._id}:`, razorpayErrorMessage(error))
    }
    return order
}
