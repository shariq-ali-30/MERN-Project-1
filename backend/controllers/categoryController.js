import Category from "../models/category.js";
import Food from "../models/food.js";
import httpError from "../utils/httpError.js";

const getAllCategories = async (req, res, next) => {
  try {
    const includeInactive = req.user?.role === "admin";
    const filter = includeInactive ? {} : { isActive: { $ne: false } };
    const categories = await Category.find(filter).sort({ name: 1 });
    res.status(200).json({ success: true, categories });
  } catch (error) { next(error); }
};

const getSingleCategory = async (req, res, next) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) throw httpError(404, "Category not found");
    res.status(200).json({ success: true, category });
  } catch (error) { next(error); }
};

const createCategory = async (req, res, next) => {
  try {
    const { name, description, image } = req.body;
    if (!name || !description || !image) throw httpError(400, "Name, description and image are required");
    const category = await Category.create({ name, description, image });
    res.status(201).json({ success: true, message: "Category created successfully", category });
  } catch (error) { next(error); }
};

const updateCategory = async (req, res, next) => {
  try {
    const updates = {};
    for (const key of ["name", "description", "image", "isActive"]) {
      if (req.body[key] !== undefined) updates[key] = req.body[key];
    }
    const category = await Category.findByIdAndUpdate(req.params.id, { $set: updates }, { new: true, runValidators: true });
    if (!category) throw httpError(404, "Category not found");
    res.status(200).json({ success: true, message: "Category updated successfully", category });
  } catch (error) { next(error); }
};

const deleteCategory = async (req, res, next) => {
  try {
    const foodCount = await Food.countDocuments({ category: req.params.id });
    if (foodCount > 0) throw httpError(409, "This category contains food items. Move or delete them before deleting the category.");
    const category = await Category.findByIdAndDelete(req.params.id);
    if (!category) throw httpError(404, "Category not found");
    res.status(200).json({ success: true, message: "Category deleted successfully" });
  } catch (error) { next(error); }
};

export { getAllCategories, getSingleCategory, createCategory, updateCategory, deleteCategory };
