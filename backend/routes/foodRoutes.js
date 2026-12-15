import express from "express";
import { getAllFoods, getSingleFood, createFood, updateFood, deleteFood, getFoodsByCategory, searchFoods } from "../controllers/foodController.js";
import { authMiddleware, adminMiddleware } from "../middleware/middleware.js";

const router = express.Router();
router.get("/admin/all", authMiddleware, adminMiddleware, getAllFoods);
router.get("/", getAllFoods);
router.get("/search", searchFoods);
router.get("/category/:id", getFoodsByCategory);
router.get("/:id", getSingleFood);
router.post("/", authMiddleware, adminMiddleware, createFood);
router.put("/:id", authMiddleware, adminMiddleware, updateFood);
router.delete("/:id", authMiddleware, adminMiddleware, deleteFood);
export default router;
