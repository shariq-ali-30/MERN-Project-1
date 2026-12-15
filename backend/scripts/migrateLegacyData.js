import "dotenv/config";
import mongoose from "mongoose";
import connectDB from "../db/connect.js";
import Food from "../models/food.js";

const run = async () => {
  await connectDB();

  const legacyFoods = await Food.collection.find(
    {},
    { projection: { _id: 1, category: 1, isAvailable: 1 } }
  ).toArray();

  const operations = [];
  let convertedCategories = 0;
  let convertedAvailability = 0;
  let unresolvedCategories = 0;

  for (const food of legacyFoods) {
    const updates = {};

    if (typeof food.category === "string") {
      if (mongoose.isValidObjectId(food.category)) {
        updates.category = new mongoose.Types.ObjectId(food.category);
        convertedCategories += 1;
      } else {
        unresolvedCategories += 1;
      }
    }

    if (typeof food.isAvailable !== "boolean") {
      const value = String(food.isAvailable ?? "true").trim().toLowerCase();
      updates.isAvailable = ["true", "1", "yes", "available", "in stock", "active"].includes(value);
      convertedAvailability += 1;
    }

    if (Object.keys(updates).length) {
      operations.push({ updateOne: { filter: { _id: food._id }, update: { $set: updates } } });
    }
  }

  if (operations.length) await Food.collection.bulkWrite(operations, { ordered: false });

  console.log("Legacy data migration completed.");
  console.log("Food category IDs converted:", convertedCategories);
  console.log("Food availability values converted:", convertedAvailability);
  console.log("Food records with non-ObjectId category values:", unresolvedCategories);
  if (unresolvedCategories) {
    console.warn("Review those food records and map their category values to valid Category IDs before using category filters.");
  }
};

run()
  .catch(error => {
    console.error("Legacy data migration failed:", error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    if (mongoose.connection.readyState !== 0) await mongoose.disconnect();
  });
