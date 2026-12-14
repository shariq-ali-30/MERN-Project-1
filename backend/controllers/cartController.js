
import Cart from "../models/cart.js";
import Food from "../models/food.js";

// Add food to cart
const addToCart = async (req, res, next) => {
  try {
    const { foodId, quantity = 1 } = req.body;

    if (!foodId) {
      throw new Error("Food ID is required");
    }

    if (!Number.isInteger(quantity) || quantity < 1) {
      throw new Error("Quantity must be at least 1");
    }

    const food = await Food.findById(foodId);

    if (!food) {
      throw new Error("Food not found");
    }

    let cart = await Cart.findOne({
      user: req.user._id,
    });

    if (!cart) {
      cart = await Cart.create({
        user: req.user._id,
        items: [{ food: foodId, quantity }],
      });
    } else {
      const existingItem = cart.items.find(
        (item) => item.food.toString() === foodId
      );

      if (existingItem) {
        existingItem.quantity += quantity;
      } else {
        cart.items.push({
          food: foodId,
          quantity,
        });
      }

      await cart.save();
    }

    await cart.populate("items.food");

    res.status(201).json({
      success: true,
      message: "Food added to cart successfully",
      cart,
    });
  } catch (error) {
    next(error);
  }
};

// Get user cart
const getCart = async (req, res, next) => {
  try {
    const cart = await Cart.findOne({
      user: req.user._id,
    }).populate("items.food");

    if (!cart) {
      throw new Error("Cart not found");
    }

    res.status(200).json({
      success: true,
      cart,
    });
  } catch (error) {
    next(error);
  }
};

// Update cart item quantity
const updateCartItem = async (req, res, next) => {
  try {
    const { itemId } = req.params;
    const { quantity } = req.body;

    if (!Number.isInteger(quantity) || quantity < 1) {
      throw new Error("Quantity must be at least 1");
    }

    const cart = await Cart.findOne({
      user: req.user._id,
    });

    if (!cart) {
      throw new Error("Cart not found");
    }

    const item = cart.items.id(itemId);

    if (!item) {
      throw new Error("Cart item not found");
    }

    item.quantity = quantity;

    await cart.save();
    await cart.populate("items.food");

    res.status(200).json({
      success: true,
      message: "Cart item updated successfully",
      cart,
    });
  } catch (error) {
    next(error);
  }
};

// Delete single cart item
const deleteCartItem = async (req, res, next) => {
  try {
    const { itemId } = req.params;

    const cart = await Cart.findOne({
      user: req.user._id,
    });

    if (!cart) {
      throw new Error("Cart not found");
    }

    const item = cart.items.id(itemId);

    if (!item) {
      throw new Error("Cart item not found");
    }

    cart.items.pull({ _id: itemId });

    await cart.save();

    res.status(200).json({
      success: true,
      message: "Cart item deleted successfully",
      cart,
    });
  } catch (error) {
    next(error);
  }
};

// Delete all cart items
const clearCart = async (req, res, next) => {
  try {
    const cart = await Cart.findOne({
      user: req.user._id,
    });

    if (!cart) {
      throw new Error("Cart not found");
    }

    cart.items = [];

    await cart.save();

    res.status(200).json({
      success: true,
      message: "Cart cleared successfully",
      cart,
    });
  } catch (error) {
    next(error);
  }
};

export {
  addToCart,
  getCart,
  updateCartItem,
  deleteCartItem,
  clearCart,
};