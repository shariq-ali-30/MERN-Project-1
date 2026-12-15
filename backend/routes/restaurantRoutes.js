import express from "express";
import { getRestaurant, createRestaurant, updateRestaurant } from "../controllers/restaurantController.js";
import { authMiddleware, adminMiddleware } from "../middleware/middleware.js";

const restaurantRoutes = express.Router();
restaurantRoutes.get("/", getRestaurant);
restaurantRoutes.post("/", authMiddleware, adminMiddleware, createRestaurant);
restaurantRoutes.put("/", authMiddleware, adminMiddleware, updateRestaurant);
export default restaurantRoutes;
