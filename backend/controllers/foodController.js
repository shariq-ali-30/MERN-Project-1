import mongoose from "mongoose";
import Food from "../models/food.js";
import Category from "../models/category.js";
import { escapeRegex, getPagination } from "../utils/domain.js";
import httpError from "../utils/httpError.js";

const foodFields = ["name", "description", "price", "category", "isAvailable", "image", "preparationTime", "isFeatured"];
const pickFoodFields = body => Object.fromEntries(foodFields.filter(key => body[key] !== undefined).map(key => [key, body[key]]));

const getAllFoods = async (req, res, next) => {
  try {
    const { page, limit, skip } = getPagination(req.query);
    const filter = {};
    const includeUnavailable = req.user?.role === "admin";
    if (!includeUnavailable) filter.isAvailable = true;
    if (req.query.category) filter.category = req.query.category;
    if (req.query.featured === "true") filter.isFeatured = true;
    if (req.query.q) {
      const regex = new RegExp(escapeRegex(String(req.query.q).trim()), "i");
      filter.$or = [{ name: regex }, { description: regex }];
    }
    const [foods, total] = await Promise.all([
      Food.find(filter).populate("category", "name image").sort({ createdAt: -1 }).skip(skip).limit(limit),
      Food.countDocuments(filter),
    ]);
    res.status(200).json({ success: true, foods, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
  } catch (error) { next(error); }
};

const getSingleFood = async (req, res, next) => {
  try {
    const food = await Food.findById(req.params.id).populate("category", "name image");
    if (!food) throw httpError(404, "Food item not found");
    res.status(200).json({ success: true, food });
  } catch (error) { next(error); }
};

const createFood = async (req, res, next) => {
  try {
    const data = pickFoodFields(req.body);
    if (!data.name || !data.description || data.price === undefined || !data.category || !data.image) {
      throw httpError(400, "Name, description, price, category and image are required");
    }
    if (!mongoose.isValidObjectId(data.category)) throw httpError(400, "Invalid category ID");
    const category = await Category.findById(data.category);
    if (!category || !category.isActive) throw httpError(400, "Please select an active category");
    const food = await Food.create(data);
    await food.populate("category", "name image");
    res.status(201).json({ success: true, message: "Food item created successfully", food });
  } catch (error) { next(error); }
};

const updateFood = async (req, res, next) => {
  try {
    const updates = pickFoodFields(req.body);
    if (updates.category !== undefined) {
      if (!mongoose.isValidObjectId(updates.category)) throw httpError(400, "Invalid category ID");
      const category = await Category.findById(updates.category);
      if (!category) throw httpError(400, "Category not found");
    }
    const food = await Food.findByIdAndUpdate(req.params.id, { $set: updates }, { new: true, runValidators: true }).populate("category", "name image");
    if (!food) throw httpError(404, "Food item not found");
    res.status(200).json({ success: true, message: "Food item updated successfully", food });
  } catch (error) { next(error); }
};

const deleteFood = async (req, res, next) => {
  try {
    const food = await Food.findOneAndUpdate(
      { _id: req.params.id, isAvailable: true },
      { $set: { isAvailable: false } },
      { new: true }
    );
    if (!food) throw httpError(404, "Available food item not found");
    res.status(200).json({ success: true, message: "Food item archived successfully", food });
  } catch (error) { next(error); }
};

const getFoodsByCategory = async (req, res, next) => {
  try {
    const { page, limit, skip } = getPagination(req.query);
    const filter = { category: req.params.id, isAvailable: true };
    const [foods, total] = await Promise.all([
      Food.find(filter).populate("category", "name image").sort({ createdAt: -1 }).skip(skip).limit(limit),
      Food.countDocuments(filter),
    ]);
    res.status(200).json({ success: true, foods, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
  } catch (error) { next(error); }
};

const searchFoods = async (req, res, next) => {
  try {
    const search = String(req.query.q || req.query.search || "").trim();
    if (!search) throw httpError(400, "Please provide a search query using q");
    const regex = new RegExp(escapeRegex(search), "i");
    const foods = await Food.find({ isAvailable: true, $or: [{ name: regex }, { description: regex }] })
      .populate("category", "name image").limit(50);
    res.status(200).json({ success: true, foods });
  } catch (error) { next(error); }
};

export { getAllFoods, getSingleFood, createFood, updateFood, deleteFood, getFoodsByCategory, searchFoods };
