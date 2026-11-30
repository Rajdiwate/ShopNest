import { Cart } from "../models/cart.model.js";
import { Order } from "../models/orders.models.js";
import { Product } from "../models/product.models.js"
import { ApiError } from "../utils/apiError.js";
import { priceOrder } from "../utils/pricing.js";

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
// Body: { shippingInfo, orderItems: [{ product, quantity }], paymentInfo: { id, status } }.
// Names, prices and totals are read from the database, not trusted from the client.
const createOrder = async (req, res, next) => {
    try {
        const { shippingInfo, orderItems, paymentInfo } = req.body;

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
            paymentInfo: {
                id: paymentInfo?.id || `COD-${Date.now()}`,
                status: paymentInfo?.status || "Pending",
            },
            ...priceOrder(items),
            paidAt: Date.now(),
            orderStatus: "Processing",
            user: req.user._id,
        })

        // The ordered items leave the cart.
        await Cart.deleteOne({ user: req.user._id })

        res.status(201).json({ success: true, order })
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

        let totalAmount = 0;
        orders.forEach((order)=>{
            totalAmount+=order.totalPrice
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

        if(current === "Processing"){
            for (const item of order.orderItems) {
                await updateStock(item.product , item.quantity)
            }
        }

        order.orderStatus = status;

        if(status === "Delivered") order.deliveredAt = Date.now();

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
