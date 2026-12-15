import Order from "../models/order.js";
import User from "../models/user.js";
import Food from "../models/food.js";
import Category from "../models/category.js";
import Reservation from "../models/reservation.js";

const getDashboardStats = async (req, res, next) => {
  try {
    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);
    const [
      totalOrders, pendingOrders, totalCustomers, totalFoods, totalCategories,
      totalReservations, revenueResult, todayOrders, todayRevenueResult,
    ] = await Promise.all([
      Order.countDocuments(),
      Order.countDocuments({ status: { $in: ["pending", "confirmed", "preparing"] } }),
      User.countDocuments({ role: "user" }),
      Food.countDocuments(),
      Category.countDocuments(),
      Reservation.countDocuments({ status: { $in: ["pending", "confirmed"] } }),
      Order.aggregate([{ $match: { paymentStatus: "paid", status: { $ne: "cancelled" } } }, { $group: { _id: null, total: { $sum: "$totalAmount" } } }]),
      Order.countDocuments({ createdAt: { $gte: today } }),
      Order.aggregate([
        { $match: { createdAt: { $gte: today }, paymentStatus: "paid", status: { $ne: "cancelled" } } },
        { $group: { _id: null, total: { $sum: "$totalAmount" } } },
      ]),
    ]);

    res.status(200).json({
      success: true,
      stats: {
        totalOrders,
        pendingOrders,
        totalCustomers,
        totalFoods,
        totalCategories,
        activeReservations: totalReservations,
        totalRevenue: revenueResult[0]?.total || 0,
        todayOrders,
        todayRevenue: todayRevenueResult[0]?.total || 0,
      },
    });
  } catch (error) { next(error); }
};

const getRecentOrders = async (req, res, next) => {
  try {
    const limit = Math.min(Math.max(Number.parseInt(req.query.limit, 10) || 10, 1), 50);
    const orders = await Order.find().populate("user", "username email").sort({ createdAt: -1 }).limit(limit);
    res.status(200).json({ success: true, orders });
  } catch (error) { next(error); }
};

const getTopFoods = async (req, res, next) => {
  try {
    const limit = Math.min(Math.max(Number.parseInt(req.query.limit, 10) || 5, 1), 20);
    const foods = await Order.aggregate([
      { $match: { status: { $ne: "cancelled" } } },
      { $unwind: "$items" },
      { $group: { _id: "$items.food", name: { $first: "$items.name" }, image: { $first: "$items.image" }, quantitySold: { $sum: "$items.quantity" }, revenue: { $sum: { $multiply: ["$items.price", "$items.quantity"] } } } },
      { $sort: { quantitySold: -1 } },
      { $limit: limit },
    ]);
    res.status(200).json({ success: true, foods });
  } catch (error) { next(error); }
};

const getSales = async (req, res, next) => {
  try {
    const days = Math.min(Math.max(Number.parseInt(req.query.days, 10) || 7, 1), 90);
    const from = new Date();
    from.setUTCHours(0, 0, 0, 0);
    from.setUTCDate(from.getUTCDate() - (days - 1));
    const sales = await Order.aggregate([
      { $match: { createdAt: { $gte: from }, paymentStatus: "paid", status: { $ne: "cancelled" } } },
      { $group: { _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } }, orders: { $sum: 1 }, revenue: { $sum: "$totalAmount" } } },
      { $sort: { _id: 1 } },
    ]);
    res.status(200).json({ success: true, days, sales });
  } catch (error) { next(error); }
};

export { getDashboardStats, getRecentOrders, getTopFoods, getSales };
