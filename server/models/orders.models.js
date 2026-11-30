import mongoose from "mongoose";
import validator from "validator";

const orderSchema = new mongoose.Schema({

    shippingInfo: {
        address: {
            type: String,
            required: true
        },
        city: {
            type: String,
            required: true
        },
        state: {
            type: String,
            required: true
        },
        country: {
            type: String,
            required: true
        },
        pinCode: {
            type: Number,
            required: true
        },
        phoneNo: {
            type: Number,
            required: true,
            validator: validator.isMobilePhone
        }
    },  
    orderItems: [
        {
            name: { type: String, required: true },
            quantity: { type: Number, required: true },
            price: { type: Number, required: true },
            image: { type: String, default: "" },
            product: { type: mongoose.Schema.ObjectId, ref: "Product", required: true },
        }
    ],
    user: {
        type: mongoose.Schema.ObjectId,
        ref: "User",
        required: true
    },
    paymentInfo: {
        // "cod" or "razorpay". Orders from before Razorpay have no method.
        method: { type: String, enum: ["cod", "razorpay"] },
        // The COD reference, or the Razorpay order id until paid, then the Razorpay payment id.
        id: { type: String, required: true },
        status: { type: String, required: true },
        razorpayOrderId: String,
    },
    paidAt: Date,
    itemsPrice: {
        type: Number,
        default: 0,
        required: true
    },
    taxPrice: {
        type: Number,
        default: 0,
        required: true
    },
    shippingPrice: {
        type: Number,
        default: 0,
        required: true
    },
    totalPrice: {
        type: Number,
        default: 0,
        required: true
    },
    orderStatus : {
        type : String,
        required: true,
        default : "processing"
    },
    deliveredAt : Date,
    createdAt : {type : Date , default : Date.now}

})


// "Pending": cash on delivery, collected when delivered. "Awaiting payment": an online order not
// paid yet; it can't ship. "Paid": money received.
export const PAYMENT_STATUS = { PENDING: "Pending", AWAITING: "Awaiting payment", PAID: "Paid" }

orderSchema.methods.isAwaitingPayment = function () {
    return this.paymentInfo?.status === PAYMENT_STATUS.AWAITING
}

orderSchema.methods.markPaid = function (paymentId) {
    if (paymentId) this.paymentInfo.id = paymentId
    this.paymentInfo.status = PAYMENT_STATUS.PAID
    this.paidAt = Date.now()
}

export const Order = mongoose.model("Order", orderSchema)