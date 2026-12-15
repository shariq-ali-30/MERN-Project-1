import mongoose from "mongoose";

const orderItemSchema = new mongoose.Schema(
  {
    food: { type: mongoose.Schema.Types.ObjectId, ref: "Food", required: true },
    name: { type: String, required: true, trim: true },
    image: { type: String, default: "" },
    price: { type: Number, required: true, min: 0 },
    quantity: { type: Number, required: true, min: 1 },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    orderNumber: { type: String, required: true, unique: true, index: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    items: { type: [orderItemSchema], required: true, validate: v => v.length > 0 },
    totalItems: { type: Number, required: true, min: 1 },
    subtotal: { type: Number, required: true, min: 0 },
    deliveryFee: { type: Number, default: 0, min: 0 },
    totalAmount: { type: Number, required: true, min: 0 },
    fulfillmentMethod: { type: String, enum: ["delivery", "pickup"], default: "delivery" },
    deliveryAddress: { type: String, trim: true, maxlength: 500, default: "" },
    contactPhone: { type: String, required: true, trim: true, maxlength: 25 },
    customerNote: { type: String, trim: true, maxlength: 500, default: "" },
    paymentMethod: { type: String, enum: ["cash_on_delivery", "cash_at_restaurant"], default: "cash_on_delivery" },
    paymentStatus: { type: String, enum: ["pending", "paid", "refunded"], default: "pending", index: true },
    status: {
      type: String,
      enum: ["pending", "confirmed", "preparing", "ready", "delivered", "cancelled"],
      default: "pending",
      index: true,
    },
  },
  { timestamps: true }
);

const Order = mongoose.models.Order || mongoose.model("Order", orderSchema);
export default Order;
