import express from "express";
import { createOrder, getMyOrders, getAllOrders, getOrderById, updateOrderStatus, cancelOrder, updatePaymentStatus } from "../controllers/orderController.js";
import { authMiddleware, adminMiddleware, staffOrAdminMiddleware } from "../middleware/middleware.js";

const router = express.Router();
router.post("/", authMiddleware, createOrder);
router.get("/my-orders", authMiddleware, getMyOrders);
router.get("/", authMiddleware, staffOrAdminMiddleware, getAllOrders);
router.get("/:id", authMiddleware, getOrderById);
router.put("/:id/cancel", authMiddleware, cancelOrder);
router.put("/:id/status", authMiddleware, staffOrAdminMiddleware, updateOrderStatus);
router.put("/:id/payment", authMiddleware, adminMiddleware, updatePaymentStatus);
export default router;
