import Food from "../models/food.js";

// Get all foods
const getAllFoods = async (req, res, next) => {
  try {
    const foods = await Food.find();

    res.status(200).json({
      success: true,
      foods,
    });
  } catch (error) {
    next(error);
  }
};

// Get single food
const getSingleFood = async (req, res, next) => {
  try {
    const food = await Food.findById(req.params.id);

    if (!food) {
      throw new Error("Food not found");
    }

    res.status(200).json({
      success: true,
      food,
    });
  } catch (error) {
    next(error);
  }
};

// Create new food
const createFood = async (req, res, next) => {
  try {
    const food = await Food.create(req.body);

    if (!food) {
      throw new Error("Food not created");
    }

    res.status(201).json({
      success: true,
      food,
    });
  } catch (error) {
    next(error);
  }
};

// Update food
const updateFood = async (req, res, next) => {
  try {
    const id = req.params.id;

    const food = await Food.findByIdAndUpdate(id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!food) {
      throw new Error("Food not found");
    }

    res.status(200).json({
      success: true,
      food,
    });
  } catch (error) {
    next(error);
  }
};

// Delete food
const deleteFood = async (req, res, next) => {
  try {
    const id = req.params.id;

    const food = await Food.findByIdAndDelete(id);

    if (!food) {
      throw new Error("Food not found");
    }

    res.status(200).json({
      success: true,
      food,
    });
  } catch (error) {
    next(error);
  }
};

// Get foods by category
const getFoodsByCategory = async (req, res, next) => {
  try {
    const foods = await Food.find({
      category: req.params.id,
    });

    res.status(200).json({
      success: true,
      foods,
    });
  } catch (error) {
    next(error);
  }
};

// Search foods
const searchFoods = async (req, res, next) => {
  try {
    const search = req.query.q || req.query.search;

    if (!search || !search.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please provide a search query",
      });
    }

    const searchRegex = new RegExp(
      search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
      "i"
    );

    const foods = await Food.find({
      $or: [
        { name: searchRegex },
        { description: searchRegex },
      ],
    });

    res.status(200).json({
      success: true,
      foods,
    });
  } catch (error) {
    next(error);
  }
};

export {
  getAllFoods,
  getSingleFood,
  createFood,
  updateFood,
  deleteFood,
  getFoodsByCategory,
  searchFoods,
};
