import express from "express";

import {
  getAllFoods,
  getSingleFood,
  createFood,
  updateFood,
  deleteFood,
  getFoodsByCategory,
  searchFoods,
} from "../controllers/foodController.js";

const router = express.Router();

router.post("/", createFood);
router.get("/", getAllFoods);
router.get("/search", searchFoods);
router.get("/category/:id", getFoodsByCategory);
router.get("/:id", getSingleFood);
router.put("/:id", updateFood);
router.delete("/:id", deleteFood);

export default router;
