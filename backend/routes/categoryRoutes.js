import express from "express";
import { getAllCategories, getSingleCategory, createCategory, updateCategory, deleteCategory } from "../controllers/categoryController.js";
import { authMiddleware, adminMiddleware } from "../middleware/middleware.js";

const categoryRoutes = express.Router();
categoryRoutes.get("/admin/all", authMiddleware, adminMiddleware, getAllCategories);
categoryRoutes.get("/", getAllCategories);
categoryRoutes.get("/:id", getSingleCategory);
categoryRoutes.post("/", authMiddleware, adminMiddleware, createCategory);
categoryRoutes.put("/:id", authMiddleware, adminMiddleware, updateCategory);
categoryRoutes.delete("/:id", authMiddleware, adminMiddleware, deleteCategory);
export default categoryRoutes;
