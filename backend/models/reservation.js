import mongoose from "mongoose";

const reservationSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    customerName: { type: String, required: true, trim: true, maxlength: 80 },
    phone: { type: String, required: true, trim: true, maxlength: 25 },
    guests: { type: Number, required: true, min: 1, max: 20 },
    reservationDate: { type: Date, required: true, index: true },
    reservationTime: { type: String, required: true, match: /^(?:[01]\d|2[0-3]):[0-5]\d$/ },
    specialRequests: { type: String, trim: true, maxlength: 500, default: "" },
    status: { type: String, enum: ["pending", "confirmed", "cancelled", "completed"], default: "pending", index: true },
  },
  { timestamps: true }
);

reservationSchema.index({ reservationDate: 1, reservationTime: 1, status: 1 });

const Reservation = mongoose.models.Reservation || mongoose.model("Reservation", reservationSchema);
export default Reservation;
