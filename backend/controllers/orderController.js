import crypto from "crypto";
import Cart from "../models/cart.js";
import Food from "../models/food.js";
import Order from "../models/order.js";
import { getPagination, canTransitionOrderStatus } from "../utils/domain.js";
import httpError from "../utils/httpError.js";
import sendEmail from "../utils/sendEmail.js";

const notify = (to, subject, html) => {
  if (to) sendEmail(to, subject, html).catch(error => console.error("Order email failed:", error.message));
};

const createOrder = async (req, res, next) => {
  try {
    const {
      fulfillmentMethod = "delivery",
      deliveryAddress = "",
      contactPhone,
      customerNote = "",
      paymentMethod = "cash_on_delivery",
    } = req.body;

    if (!["delivery", "pickup"].includes(fulfillmentMethod)) throw httpError(400, "Invalid fulfillment method");
    if (!["cash_on_delivery", "cash_at_restaurant"].includes(paymentMethod)) throw httpError(400, "Invalid payment method");
    if (!contactPhone || !String(contactPhone).trim()) throw httpError(400, "Contact phone is required");
    if (fulfillmentMethod === "delivery" && !String(deliveryAddress).trim()) {
      throw httpError(400, "Delivery address is required for delivery orders");
    }

    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart || cart.items.length === 0) throw httpError(400, "Your cart is empty");

    const ids = cart.items.map(item => item.food);
    const foods = await Food.find({ _id: { $in: ids }, isAvailable: true });
    const foodMap = new Map(foods.map(food => [food._id.toString(), food]));
    if (foodMap.size !== cart.items.length) throw httpError(409, "One or more cart items are no longer available. Refresh your cart.");

    const items = cart.items.map(item => {
      const food = foodMap.get(item.food.toString());
      return {
        food: food._id,
        name: food.name,
        image: food.image,
        price: food.price,
        quantity: item.quantity,
      };
    });

    const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
    const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const configuredDeliveryFee = Number(process.env.DELIVERY_FEE ?? 0);
    const deliveryFee = fulfillmentMethod === "delivery" && Number.isFinite(configuredDeliveryFee)
      ? Math.max(configuredDeliveryFee, 0)
      : 0;
    const order = await Order.create({
      orderNumber: "DF-" + Date.now() + "-" + crypto.randomBytes(3).toString("hex").toUpperCase(),
      user: req.user._id,
      items,
      totalItems,
      subtotal,
      deliveryFee,
      totalAmount: subtotal + deliveryFee,
      fulfillmentMethod,
      deliveryAddress: String(deliveryAddress).trim(),
      contactPhone: String(contactPhone).trim(),
      customerNote: String(customerNote).trim(),
      paymentMethod,
    });

    cart.items = [];
    await cart.save();

    notify(
      req.user.email,
      "DineFlow order " + order.orderNumber + " received",
      "<p>Thank you. Your order <strong>" + order.orderNumber + "</strong> has been received.</p><p>Total: Rs. " + order.totalAmount + "</p>"
    );

    res.status(201).json({ success: true, message: "Order placed successfully", order });
  } catch (error) { next(error); }
};

const getMyOrders = async (req, res, next) => {
  try {
    const { page, limit, skip } = getPagination(req.query);
    const [orders, total] = await Promise.all([
      Order.find({ user: req.user._id }).sort({ createdAt: -1 }).skip(skip).limit(limit),
      Order.countDocuments({ user: req.user._id }),
    ]);
    res.status(200).json({ success: true, orders, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
  } catch (error) { next(error); }
};

const getAllOrders = async (req, res, next) => {
  try {
    const { page, limit, skip } = getPagination(req.query);
    const filter = {};
    if (req.query.status) filter.status = req.query.status;
    if (req.query.from || req.query.to) {
      filter.createdAt = {};
      if (req.query.from) filter.createdAt.$gte = new Date(req.query.from);
      if (req.query.to) filter.createdAt.$lte = new Date(req.query.to);
    }
    const [orders, total] = await Promise.all([
      Order.find(filter).populate("user", "username email phone").sort({ createdAt: -1 }).skip(skip).limit(limit),
      Order.countDocuments(filter),
    ]);
    res.status(200).json({ success: true, orders, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
  } catch (error) { next(error); }
};

const getOrderById = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id).populate("user", "username email phone");
    if (!order) throw httpError(404, "Order not found");
    const ownerId = order.user._id ? order.user._id.toString() : order.user.toString();
    if (ownerId !== req.user._id.toString() && !["admin", "staff"].includes(req.user.role)) {
      throw httpError(403, "You cannot access this order");
    }
    res.status(200).json({ success: true, order });
  } catch (error) { next(error); }
};

const updateOrderStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const order = await Order.findById(req.params.id).populate("user", "email username");
    if (!order) throw httpError(404, "Order not found");
    if (!canTransitionOrderStatus(order.status, status)) {
      throw httpError(400, "Order status cannot change from " + order.status + " to " + status);
    }
    order.status = status;
    if (status === "delivered" && order.paymentStatus === "pending") order.paymentStatus = "paid";
    await order.save();
    notify(order.user.email, "Order " + order.orderNumber + " update", "<p>Your order status is now <strong>" + status + "</strong>.</p>");
    res.status(200).json({ success: true, message: "Order status updated successfully", order });
  } catch (error) { next(error); }
};

const cancelOrder = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id).populate("user", "email");
    if (!order) throw httpError(404, "Order not found");
    const ownerId = order.user._id ? order.user._id.toString() : order.user.toString();
    const privileged = ["admin", "staff"].includes(req.user.role);
    if (ownerId !== req.user._id.toString() && !privileged) throw httpError(403, "You cannot cancel this order");
    if (!canTransitionOrderStatus(order.status, "cancelled")) {
      throw httpError(400, "This order can no longer be cancelled");
    }
    order.status = "cancelled";
    await order.save();
    notify(order.user.email, "Order " + order.orderNumber + " cancelled", "<p>Your order has been cancelled.</p>");
    res.status(200).json({ success: true, message: "Order cancelled successfully", order });
  } catch (error) { next(error); }
};

const updatePaymentStatus = async (req, res, next) => {
  try {
    const { paymentStatus } = req.body;
    if (!["pending", "paid", "refunded"].includes(paymentStatus)) throw httpError(400, "Invalid payment status");
    const order = await Order.findById(req.params.id);
    if (!order) throw httpError(404, "Order not found");
    if (order.status === "cancelled" && paymentStatus === "paid") throw httpError(400, "A cancelled order cannot be marked as paid");
    if (paymentStatus === "refunded" && order.paymentStatus !== "paid") throw httpError(400, "Only paid orders can be refunded");
    order.paymentStatus = paymentStatus;
    await order.save();
    res.status(200).json({ success: true, message: "Payment status updated successfully", order });
  } catch (error) { next(error); }
};

export { createOrder, getMyOrders, getAllOrders, getOrderById, updateOrderStatus, cancelOrder, updatePaymentStatus };
