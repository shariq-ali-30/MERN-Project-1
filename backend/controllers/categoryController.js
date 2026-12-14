import Category from "../models/category.js";

// Get all categories
const getAllCategories = async (req, res, next) => {
  try {
    const categories = await Category.find();

    if (!categories) {
      throw new Error("No categories found");
    }

    res.status(200).json({ success: true, categories });
  } catch (error) {
    next(error);
  }
};

// Get single category
const getSingleCategory = async (req, res, next) => {
  try {
    const category = await Category.findById(req.params.id);

    if (!category) {
      throw new Error("Category not found");
    }

    res.status(200).json({ success: true, category });
  } catch (error) {
    next(error);
  }
};

// Create new category
const createCategory = async (req, res, next) => {
  try {
    const category = await Category.create(req.body);

    if (!category) {
      throw new Error("Category not created");
    }

    res.status(201).json({ success: true, category });
  } catch (error) {
    next(error);
  }
};

// Update category
const updateCategory = async (req, res, next) => {
  try {
    const id = req.params.id;
    const category = await Category.findByIdAndUpdate(id, req.body, {
      new: true,
    });

    if (!category) {
      throw new Error("Category not found");
    }

    res.status(200).json({ success: true, category });
  } catch (error) {
    next(error);
  }
};

// Delete category
const deleteCategory = async (req, res, next) => {
  try {
    const id = req.params.id;
    const category = await Category.findByIdAndDelete(id);

    if (!category) {
      throw new Error("Category not found");
    }

    res.status(200).json({ success: true, category });
  } catch (error) {
    next(error);
  }
};

export {
  getAllCategories,
  getSingleCategory,
  createCategory,
  updateCategory,
  deleteCategory,
};
