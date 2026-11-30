import { Order } from "../models/orders.models.js";
import { ApiError } from "../utils/apiError.js";
import { checkoutDetails, isValidPaymentSignature, razorpayEnabled, syncOnlinePayment } from "../utils/razorpay.js";

// GET /payment/config: which payment methods the checkout may offer.
const getPaymentConfig = (req, res) => {
    res.status(200).json({ success: true, razorpay: { enabled: razorpayEnabled() } })
}

// The signed-in shopper's own online order, or an error to pass on.
const findOwnOnlineOrder = async (req) => {
    const order = await Order.findById(req.params.id)
    if (!order || order.user.toString() !== req.user._id.toString()) {
        return { error: new ApiError("Order not found", 404) }
    }
    if (order.paymentInfo.method !== "razorpay") {
        return { error: new ApiError("This order is paid on delivery", 400) }
    }
    return { order }
}

// POST /order/:id/pay: the Checkout details to pay (again) for an unpaid online order.
// If Razorpay already has the money, the order is marked paid and no `payment` is returned.
const startPayment = async (req, res, next) => {
    try {
        const { order, error } = await findOwnOnlineOrder(req)
        if (error) return next(error)
        if (!razorpayEnabled()) {
            return next(new ApiError("Online payment isn't available right now", 400))
        }

        await syncOnlinePayment(order)
        if (!order.isAwaitingPayment()) {
            return res.status(200).json({ success: true, order })
        }
        return res.status(200).json({ success: true, order, payment: checkoutDetails(order) })
    } catch (error) {
        return next(new ApiError(error.message, 400))
    }
}

// POST /order/:id/pay/verify
// Body: { razorpay_order_id, razorpay_payment_id, razorpay_signature }, as Checkout returns them.
const verifyPayment = async (req, res, next) => {
    try {
        const { order, error } = await findOwnOnlineOrder(req)
        if (error) return next(error)
        // Already confirmed (a retry, or the sync got there first).
        if (!order.isAwaitingPayment()) {
            return res.status(200).json({ success: true, order })
        }

        const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body ?? {}
        const valid = razorpay_order_id === order.paymentInfo.razorpayOrderId && isValidPaymentSignature({
            razorpayOrderId: razorpay_order_id,
            paymentId: razorpay_payment_id,
            signature: razorpay_signature,
        })
        if (!valid) {
            return next(new ApiError("We couldn't verify this payment. If money left your account, it will show here shortly.", 400))
        }

        order.markPaid(razorpay_payment_id)
        await order.save({ validateBeforeSave: false })
        return res.status(200).json({ success: true, order })
    } catch (error) {
        return next(new ApiError(error.message, 400))
    }
}

export { getPaymentConfig, startPayment, verifyPayment }
