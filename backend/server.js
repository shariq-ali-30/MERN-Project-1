import "dotenv/config";
import app from "./app.js";
import connectDB from "./db/connect.js";

const PORT = Number(process.env.PORT) || 5000;

try {
  await connectDB();
  const server = app.listen(PORT, () => console.log("DineFlow API listening on port " + PORT));

  const shutdown = signal => {
    console.log(signal + " received. Shutting down gracefully...");
    server.close(() => process.exit(0));
  };
  process.on("SIGINT", () => shutdown("SIGINT"));
  process.on("SIGTERM", () => shutdown("SIGTERM"));
} catch (error) {
  console.error("Unable to start DineFlow API:", error.message);
  process.exit(1);
}
