import express from "express";
import { getDashboardStats, getRecentOrders, getTopFoods, getSales } from "../controllers/dashboardController.js";
import { authMiddleware, adminMiddleware } from "../middleware/middleware.js";

const router = express.Router();
router.use(authMiddleware, adminMiddleware);
router.get("/stats", getDashboardStats);
router.get("/recent-orders", getRecentOrders);
router.get("/top-foods", getTopFoods);
router.get("/sales", getSales);
export default router;
