import express from "express";
import { getAllUsers } from "../controllers/userController.js";
import { authMiddleware, adminMiddleware } from "../middleware/middleware.js";

const userRoutes = express.Router();

userRoutes.get("/", authMiddleware, adminMiddleware, getAllUsers);

export default userRoutes;