import { Cart } from "../models/cart.model.js";
import { Order, PAYMENT_STATUS } from "../models/orders.models.js";
import { Product } from "../models/product.models.js"
import { ApiError } from "../utils/apiError.js";
import { priceOrder } from "../utils/pricing.js";
import { checkoutDetails, createRazorpayOrder, razorpayEnabled, razorpayErrorMessage, syncOnlinePayment } from "../utils/razorpay.js";

const PAYMENT_METHODS = ["cod", "razorpay"]

const STATUSES = ["Processing", "Shipped", "Delivered"]

// Stored statuses may be lowercase ("processing" was the old default).
const normalizeStatus = (status = "") => STATUSES.find(s => s.toLowerCase() === status.toLowerCase()) ?? status

async function updateStock(productId , quantity ){
    const product = await Product.findById(productId);
    if(!product) return
    product.stock = Math.max(product.stock - quantity, 0)
    await product.save({validateBeforeSave:false})
}

// Create a new Order
// Body: { shippingInfo, orderItems: [{ product, quantity }], paymentMethod: "cod" | "razorpay" }.
// Names, prices and totals are read from the database, not trusted from the client.
// A Razorpay order is saved as "Awaiting payment" and the response carries what Checkout needs;
// the browser then pays and calls POST /order/:id/pay/verify.
const createOrder = async (req, res, next) => {
    try {
        const { shippingInfo, orderItems, paymentMethod = "cod" } = req.body;

        if (!PAYMENT_METHODS.includes(paymentMethod)) {
            return next(new ApiError("Choose cash on delivery or online payment", 400))
        }
        const online = paymentMethod === "razorpay"
        if (online && !razorpayEnabled()) {
            return next(new ApiError("Online payment isn't available right now. Choose cash on delivery.", 400))
        }

        if (!Array.isArray(orderItems) || orderItems.length === 0) {
            return next(new ApiError("Your order has no items", 400))
        }

        const items = []
        for (const item of orderItems) {
            const quantity = Number(item.quantity)
            const product = await Product.findById(item.product)
            if (!product) {
                return next(new ApiError("A product in your order no longer exists", 404))
            }
            if (!Number.isInteger(quantity) || quantity < 1) {
                return next(new ApiError(`Invalid quantity for ${product.name}`, 400))
            }
            if (quantity > product.stock) {
                return next(new ApiError(`Only ${product.stock} of ${product.name} in stock`, 400))
            }
            items.push({
                product: product._id,
                name: product.name,
                price: product.price,
                image: product.images?.[0]?.url ?? "",
                quantity,
            })
        }

        const order = await Order.create({
            shippingInfo,
            orderItems: items,
            paymentInfo: online
                ? { method: "razorpay", id: "not-started", status: PAYMENT_STATUS.AWAITING }
                : { method: "cod", id: `COD-${Date.now()}`, status: PAYMENT_STATUS.PENDING },
            ...priceOrder(items),
            orderStatus: "Processing",
            user: req.user._id,
        })

        let payment
        if (online) {
            try {
                const razorpayOrder = await createRazorpayOrder(order)
                order.paymentInfo.id = razorpayOrder.id
                order.paymentInfo.razorpayOrderId = razorpayOrder.id
                await order.save({ validateBeforeSave: false })
            } catch (error) {
                await order.deleteOne()
                return next(new ApiError(`Couldn't start the online payment: ${razorpayErrorMessage(error)} Try again, or choose cash on delivery.`, 502))
            }
            payment = checkoutDetails(order)
        }

        // The ordered items leave the cart. An unpaid online order stays in the shopper's orders,
        // where they can pay for it later.
        await Cart.deleteOne({ user: req.user._id })

        res.status(201).json({ success: true, order, payment })
    } catch (error) {
        return next(new ApiError(error.message, 400))
    }
}

//Get Single Order (its owner or an admin)
const getSingleOrder = async (req, res, next) => {
    try {
        const order = await Order.findById(req.params.id).populate("user", "name email")
        if (!order) {
            return next(new ApiError("Order not found", 404));
        }
        if (req.user.role !== "admin" && order.user?._id.toString() !== req.user._id.toString()) {
            return next(new ApiError("Order not found", 404));
        }
        await syncOnlinePayment(order)
        return res.status(200).json({ success: true, order })
    } catch (error) {
        return next(new ApiError(error.message, 400))
    }
}

//Get logged in user Orders
const myOrders = async (req, res, next) => {
    try {
        const orders = await Order.find({user : req.user._id}).sort({ createdAt: -1 })

        return res.status(200).json({ success: true, orders })
    } catch (error) {
        return next(new ApiError(error.message, 400))
    }
}

//get All Orders --Admin
const getAllOrders = async(req,res,next)=>{
    try {
        const orders = await Order.find().populate("user", "name email").sort({ createdAt: -1 });

        // Revenue counts every order except online orders that were never paid.
        let totalAmount = 0;
        orders.forEach((order)=>{
            if (!order.isAwaitingPayment()) totalAmount+=order.totalPrice
        })
        return res.status(200).json({success : true ,totalAmount, orders})
    } catch (error) {
        return next(new ApiError(error.message , 400))
    }
}

//update order Status -- Admin
// Statuses only move forward: Processing -> Shipped -> Delivered. Stock is taken once, when
// the order leaves Processing.
const updateOrderStatus = async(req,res,next)=>{
    try {
        const status = req.body.status
        if(!STATUSES.includes(status)){
            return next(new ApiError(`Status must be one of ${STATUSES.join(", ")}`, 400))
        }

        const order = await Order.findById(req.params.id);
        if(!order){
            return next(new ApiError("No Order found" , 404));
        }

        const current = normalizeStatus(order.orderStatus)
        if(current === "Delivered"){
            return next(new ApiError("Order already delivered", 400))
        }
        if(STATUSES.indexOf(status) <= STATUSES.indexOf(current)){
            return next(new ApiError(`Order is already ${current}`, 400))
        }
        if(order.isAwaitingPayment()){
            return next(new ApiError("This order is waiting for its online payment", 400))
        }

        if(current === "Processing"){
            for (const item of order.orderItems) {
                await updateStock(item.product , item.quantity)
            }
        }

        order.orderStatus = status;

        if(status === "Delivered"){
            order.deliveredAt = Date.now();
            // Cash on delivery is collected on delivery.
            if(order.paymentInfo.status === PAYMENT_STATUS.PENDING) order.markPaid()
        }

        await order.save({validateBeforeSave:false})

        return res.status(200).json({success : true , order})

    } catch (error) {
        return next(new ApiError(error.message , 400))
    }
}

//Delete Order --Admin
const deleteOrder = async(req,res,next)=>{
    try {

        const order = await Order.findByIdAndDelete(req.params.id);
        if(!order){
            return next(new ApiError("no order found" , 404));
        }
        return res.status(200).json({success :true})



    } catch (error) {
        return next(new ApiError(error.message , 400))
    }
}


export { createOrder, getSingleOrder , myOrders , getAllOrders , updateOrderStatus , deleteOrder}
