import mongoose from "mongoose";

const foodSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 100, index: true },
    description: { type: String, required: true, trim: true, maxlength: 1000 },
    price: { type: Number, required: true, min: 0 },
    category: { type: mongoose.Schema.Types.ObjectId, ref: "Category", required: true, index: true },
    isAvailable: { type: Boolean, default: true, index: true },
    image: { type: String, required: true, trim: true },
    preparationTime: { type: Number, min: 1, max: 240, default: 20 },
    isFeatured: { type: Boolean, default: false, index: true },
  },
  { timestamps: true }
);

const Food = mongoose.models.Food || mongoose.model("Food", foodSchema);
export default Food;
