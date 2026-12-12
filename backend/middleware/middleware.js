import jwt from "jsonwebtoken";
import User from "../models/user.js";

// Error Middleware
const errorHandler = (err, req, res, next) => {
  res.status(400).json({
    success: false,
    message: err.message,
  });
};

// Authentication Middleware
const authMiddleware = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      throw new Error("No token provided");
    }

    const token = req.headers.authorization.split(" ")[1];

    if (!token) {
      throw new Error("No token provided");
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;

    next();
  } catch (error) {
    next(error);
  }
};

// Admin Middleware
const adminMiddleware = async (req, res, next) => {
  try {
    const id = req.user.id;

    const user = await User.findById({ _id: id });
    if (!user) {
      throw new Error("User not found");
    }
    if (user.role !== "admin") {
      throw new Error("Access denied. Admin only.");
    }
    next();
  }catch (error) {
    next(error);
  }
};

export { authMiddleware, errorHandler, adminMiddleware };