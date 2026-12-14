import express from "express";
import dotenv from "dotenv";
import {errorHandler} from "./middleware/middleware.js";
import connectDB from "./db/connect.js";
import authRoutes from "./routes/authRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import restaurantRoutes from "./routes/restaurantRoutes.js";
import categoryRoutes from "./routes/categoryRoutes.js";
import foodRoutes from "./routes/foodRoutes.js";
import cartRoutes from "./routes/cartRoutes.js";

dotenv.config();

const app = express();

app.use(express.json());

app.get("/api/health", (req, res) => {
  res.send("Server is running");
});

// Authentication Routes
app.use("/api/auth", authRoutes);

// User Routes
app.use("/api/users", userRoutes);

// Restaurant Routes
app.use("/api/restaurant", restaurantRoutes);

// Category Routes
app.use("/api/categories", categoryRoutes);

// Food Routs
app.use("/api/foods", foodRoutes);

// Cart Routs
app.use("/api/cart", cartRoutes);

app.listen(process.env.PORT, () => {
  console.log(`Server running on port ${process.env.PORT}`);
  connectDB();
});

// Error Middleware
app.use(errorHandler);