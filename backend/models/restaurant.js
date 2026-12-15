import mongoose from "mongoose";

const restaurantSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    address: { type: String, required: true, trim: true, maxlength: 500 },
    phone: { type: String, required: true, trim: true, maxlength: 25 },
    email: { type: String, required: true, trim: true, lowercase: true },
    website: { type: String, trim: true, default: "" },
    logo: { type: String, trim: true, default: "" },
    banner: { type: String, trim: true, default: "" },
    description: { type: String, trim: true, maxlength: 2000, default: "" },
    rating: { type: Number, min: 0, max: 5, default: 0 },
    reviews: { type: [mongoose.Schema.Types.Mixed], default: [] },
    openingHours: { type: mongoose.Schema.Types.Mixed, default: {} },
  },
  { timestamps: true }
);

const Restaurant = mongoose.models.Restaurant || mongoose.model("Restaurant", restaurantSchema);
export default Restaurant;
