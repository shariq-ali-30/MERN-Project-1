import express from "express";
import { getRestaurant, updateRestaurant } from "../controllers/restaurantController.js";

const restaurantRoutes = express.Router();

restaurantRoutes.get("/", getRestaurant);
restaurantRoutes.put("/", updateRestaurant);

export default restaurantRoutes;