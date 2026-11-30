import { Router } from "express";
import { authorizeRoles, verifyJWT } from "../middleware/auth.middleware.js";
import { createOrder, getSingleOrder, myOrders, getAllOrders, updateOrderStatus, deleteOrder } from "../controller/orderController.js";
import { getPaymentConfig, startPayment, verifyPayment } from "../controller/paymentController.js";

const router = Router();

router.route('/order/new').post(verifyJWT, createOrder)

router.route('/order/:id').get(verifyJWT, getSingleOrder)

// Razorpay: open Checkout for an unpaid online order, then confirm the payment it returns.
router.route('/payment/config').get(getPaymentConfig)
router.route('/order/:id/pay').post(verifyJWT, startPayment)
router.route('/order/:id/pay/verify').post(verifyJWT, verifyPayment)

router.route('/orders/me').get(verifyJWT, myOrders)

router.route('/admin/orders').get(verifyJWT, authorizeRoles("admin"), getAllOrders)

router.route('/admin/order/:id')
    .put(verifyJWT, authorizeRoles("admin"), updateOrderStatus)
    .delete(verifyJWT, authorizeRoles("admin"), deleteOrder)


export default router