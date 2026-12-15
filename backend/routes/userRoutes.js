import express from "express";
import { getAllUsers, getSingleUser, updateUser, updateUserRole, deleteUser, getProfile, updateProfile } from "../controllers/userController.js";
import { authMiddleware, adminMiddleware } from "../middleware/middleware.js";

const userRoutes = express.Router();
userRoutes.get("/profile", authMiddleware, getProfile);
userRoutes.put("/profile", authMiddleware, updateProfile);
userRoutes.use(authMiddleware, adminMiddleware);
userRoutes.get("/", getAllUsers);
userRoutes.get("/:id", getSingleUser);
userRoutes.put("/:id", updateUser);
userRoutes.patch("/:id/role", updateUserRole);
userRoutes.delete("/:id", deleteUser);
export default userRoutes;
