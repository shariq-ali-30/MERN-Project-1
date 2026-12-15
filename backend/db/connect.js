import mongoose from "mongoose";

const connectDB = async () => {
  if (!process.env.MONGO_URI) throw new Error("MONGO_URI is not configured. Add it to your backend .env file.");
  mongoose.set("strictQuery", true);
  await mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 10000 });
  console.log("MongoDB connected successfully");
  return mongoose.connection;
};

export default connectDB;
