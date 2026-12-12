import Restaurant from "../models/restaurant.js";
import dotenv from "dotenv";

dotenv.config();

// Get restaurant
const getRestaurant = async (req, res, next) => {
    const restaurant = await Restaurant.findById(process.env.RESTAURANT_ID);

    if (!restaurant) {
        return res.status(404).json({ message: "Restaurant not found" });
    }

    res.json({ success: true, data: restaurant });
};

// Update restaurant
const updateRestaurant = async (req, res, next) => {
    const updatedRestaurant = await Restaurant.findByIdAndUpdate(process.env.RESTAURANT_ID, req.body, { new: true });
    
    if (!updatedRestaurant) {
        return res.status(404).json({ message: "Restaurant not found" });
    }
    
    res.json({ success: true, data: updatedRestaurant });
};

export { getRestaurant, updateRestaurant };