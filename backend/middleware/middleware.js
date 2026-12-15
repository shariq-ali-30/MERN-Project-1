import jwt from "jsonwebtoken";
import User from "../models/user.js";
import httpError from "../utils/httpError.js";

const errorHandler = (err, req, res, next) => {
  if (res.headersSent) return next(err);

  let statusCode = err.statusCode || err.status || 500;
  let message = err.message || "Internal server error";

  if (err.name === "ValidationError" || err.name === "CastError") statusCode = 400;
  if (err.code === 11000) {
    statusCode = 409;
    message = "A record with this value already exists";
  }
  if (err.name === "JsonWebTokenError" || err.name === "TokenExpiredError") {
    statusCode = 401;
    message = "Invalid or expired authentication token";
  }

  res.status(statusCode).json({
    success: false,
    message: statusCode >= 500 && process.env.NODE_ENV === "production" ? "Something went wrong" : message,
  });
};

const notFound = (req, res, next) => {
  next(httpError(404, `Route not found: ${req.method} ${req.originalUrl}`));
};

const authMiddleware = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization || "";
    if (!authHeader.startsWith("Bearer ")) {
      throw httpError(401, "Authentication required. Please provide a Bearer token.");
    }

    const token = authHeader.slice(7).trim();
    if (!token) throw httpError(401, "Authentication token is missing");

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select("+tokenVersion");

    if (!user) throw httpError(401, "User account no longer exists");
    if (!user.isActive) throw httpError(403, "This account has been deactivated");
    if ((decoded.tokenVersion ?? 0) !== (user.tokenVersion ?? 0)) {
      throw httpError(401, "Session has expired. Please log in again.");
    }

    req.user = user;
    req.authToken = token;
    next();
  } catch (error) {
    if (error.statusCode) return next(error);
    if (error.name === "JsonWebTokenError" || error.name === "TokenExpiredError") {
      return next(httpError(401, "Invalid or expired authentication token"));
    }
    if (error.message === "secretOrPublicKey must have a value") {
      return next(httpError(500, "JWT_SECRET is not configured"));
    }
    next(error);
  }
};

const roleMiddleware = (...roles) => (req, res, next) => {
  if (!req.user) return next(httpError(401, "Authentication required"));
  if (!roles.includes(req.user.role)) return next(httpError(403, "You do not have permission to perform this action"));
  next();
};

const adminMiddleware = roleMiddleware("admin");
const staffOrAdminMiddleware = roleMiddleware("staff", "admin");

export { authMiddleware, errorHandler, notFound, roleMiddleware, adminMiddleware, staffOrAdminMiddleware };
