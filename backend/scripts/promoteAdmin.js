import "dotenv/config";
import mongoose from "mongoose";
import connectDB from "../db/connect.js";
import User from "../models/user.js";

const run = async () => {
  const email = String(process.env.ADMIN_EMAIL || "").trim().toLowerCase();
  if (!email) throw new Error("Set ADMIN_EMAIL to the email of an account that has already signed up.");
  await connectDB();
  const user = await User.findOneAndUpdate(
    { email },
    { $set: { role: "admin", emailVerified: true, isActive: true } },
    { new: true, runValidators: true }
  );
  if (!user) throw new Error("No account found for ADMIN_EMAIL. Sign up first, then run this command.");
  console.log("Admin role assigned to " + user.email);
};

run()
  .catch(error => {
    console.error("Admin setup failed:", error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    if (mongoose.connection.readyState !== 0) await mongoose.disconnect();
  });
