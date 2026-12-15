import Cart from "../models/cart.js";
import Food from "../models/food.js";
import { getCartTotals } from "../utils/domain.js";
import httpError from "../utils/httpError.js";

const respondWithCart = async (res, cart, statusCode = 200, message = "Cart retrieved successfully") => {
  await cart.populate("items.food", "name price image isAvailable");
  const totals = getCartTotals(cart.items);
  return res.status(statusCode).json({ success: true, message, cart, totals: { ...totals, totalAmount: totals.subtotal } });
};

const getCart = async (req, res, next) => {
  try {
    const cart = await Cart.findOneAndUpdate(
      { user: req.user._id },
      { $setOnInsert: { user: req.user._id, items: [] } },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );
    await respondWithCart(res, cart);
  } catch (error) { next(error); }
};

const addToCart = async (req, res, next) => {
  try {
    const foodId = String(req.body.foodId || "");
    const quantity = Number(req.body.quantity ?? 1);
    if (!foodId) throw httpError(400, "Food ID is required");
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 99) throw httpError(400, "Quantity must be between 1 and 99");
    const food = await Food.findById(foodId);
    if (!food || !food.isAvailable) throw httpError(404, "Food item is unavailable");
    let cart = await Cart.findOne({ user: req.user._id });
    if (!cart) cart = await Cart.create({ user: req.user._id, items: [] });
    const existingItem = cart.items.find(item => item.food.toString() === foodId);
    if (existingItem) {
      if (existingItem.quantity + quantity > 99) throw httpError(400, "Maximum quantity per item is 99");
      existingItem.quantity += quantity;
    } else cart.items.push({ food: foodId, quantity });
    await cart.save();
    await respondWithCart(res, cart, 200, "Food added to cart successfully");
  } catch (error) { next(error); }
};

const updateCartItem = async (req, res, next) => {
  try {
    const quantity = Number(req.body.quantity);
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 99) throw httpError(400, "Quantity must be between 1 and 99");
    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) throw httpError(404, "Cart not found");
    const item = cart.items.id(req.params.itemId);
    if (!item) throw httpError(404, "Cart item not found");
    item.quantity = quantity;
    await cart.save();
    await respondWithCart(res, cart, 200, "Cart item updated successfully");
  } catch (error) { next(error); }
};

const deleteCartItem = async (req, res, next) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) throw httpError(404, "Cart not found");
    const item = cart.items.id(req.params.itemId);
    if (!item) throw httpError(404, "Cart item not found");
    item.deleteOne();
    await cart.save();
    await respondWithCart(res, cart, 200, "Cart item removed successfully");
  } catch (error) { next(error); }
};

const clearCart = async (req, res, next) => {
  try {
    const cart = await Cart.findOneAndUpdate(
      { user: req.user._id },
      { $set: { items: [] } },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );
    await respondWithCart(res, cart, 200, "Cart cleared successfully");
  } catch (error) { next(error); }
};

export { addToCart, getCart, updateCartItem, deleteCartItem, clearCart };
