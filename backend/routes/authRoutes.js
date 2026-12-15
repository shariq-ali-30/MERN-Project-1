import express from "express";
import { signup, login, verifyEmail, verifyOtp, forgotPassword, resetPassword, getMe, logout } from "../controllers/authController.js";
import { authMiddleware } from "../middleware/middleware.js";

const authRoutes = express.Router();
authRoutes.post("/signup", signup);
authRoutes.post("/login", login);
authRoutes.post("/verify-email", verifyEmail);
authRoutes.post("/resend-verification", verifyEmail);
authRoutes.post("/verify-otp", verifyOtp);
authRoutes.post("/forgot-password", forgotPassword);
authRoutes.post("/reset-password", resetPassword);
authRoutes.post("/reset-password/:token", resetPassword);
authRoutes.get("/me", authMiddleware, getMe);
authRoutes.post("/logout", authMiddleware, logout);
export default authRoutes;
