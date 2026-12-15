import express from "express";
import { addToCart, getCart, updateCartItem, deleteCartItem, clearCart } from "../controllers/cartController.js";
import { authMiddleware } from "../middleware/middleware.js";

const router = express.Router();
router.use(authMiddleware);
router.post("/", addToCart);
router.get("/", getCart);
router.put("/:itemId", updateCartItem);
router.delete("/:itemId", deleteCartItem);
router.delete("/", clearCart);
export default router;
