import mongoose from "mongoose";
import Restaurant from "../models/restaurant.js";
import httpError from "../utils/httpError.js";

const restaurantFields = ["name", "address", "phone", "email", "website", "logo", "banner", "description", "rating", "reviews", "openingHours"];
const pickRestaurantFields = body => Object.fromEntries(
  restaurantFields.filter(key => body[key] !== undefined).map(key => [key, body[key]])
);

const getCurrentRestaurant = async () => {
  const id = process.env.RESTAURANT_ID;
  if (id) {
    if (!mongoose.isValidObjectId(id)) throw httpError(500, "RESTAURANT_ID must be a valid MongoDB ObjectId");
    return Restaurant.findById(id);
  }
  return Restaurant.findOne().sort({ createdAt: 1 });
};

const getRestaurant = async (req, res, next) => {
  try {
    const restaurant = await getCurrentRestaurant();
    if (!restaurant) throw httpError(404, "Restaurant profile has not been configured yet");
    res.status(200).json({ success: true, restaurant });
  } catch (error) { next(error); }
};

const createRestaurant = async (req, res, next) => {
  try {
    const existing = await getCurrentRestaurant();
    if (existing) throw httpError(409, "A restaurant profile already exists");
    const data = pickRestaurantFields(req.body);
    for (const key of ["name", "address", "phone", "email"]) {
      if (!data[key]) throw httpError(400, key + " is required");
    }
    const configuredId = process.env.RESTAURANT_ID;
    const restaurant = await Restaurant.create(configuredId ? { ...data, _id: configuredId } : data);
    res.status(201).json({ success: true, message: "Restaurant profile created successfully", restaurant });
  } catch (error) { next(error); }
};

const updateRestaurant = async (req, res, next) => {
  try {
    const current = await getCurrentRestaurant();
    if (!current) throw httpError(404, "Restaurant profile has not been configured yet");
    const updates = pickRestaurantFields(req.body);
    const restaurant = await Restaurant.findByIdAndUpdate(current._id, { $set: updates }, { new: true, runValidators: true });
    res.status(200).json({ success: true, message: "Restaurant profile updated successfully", restaurant });
  } catch (error) { next(error); }
};

export { getRestaurant, createRestaurant, updateRestaurant };
