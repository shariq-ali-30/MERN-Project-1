import express from "express";
import { getAllUsers, getSingleUser, updateUser, deleteUser, getProfile, updateProfile } from "../controllers/userController.js";
import { authMiddleware, adminMiddleware } from "../middleware/middleware.js";

const userRoutes = express.Router();

userRoutes.get("/", authMiddleware, adminMiddleware, getAllUsers);
userRoutes.use("/:id", authMiddleware, getSingleUser);
userRoutes.put("/:id", authMiddleware, updateUser);
userRoutes.delete("/:id", authMiddleware, deleteUser);
userRoutes.get("/profile", authMiddleware, getProfile);
userRoutes.put("/profile", authMiddleware, updateProfile);

export default userRoutes;
