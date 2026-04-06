import dns from "node:dns";
dns.setServers(["1.1.1.1"]);
import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config();

const db_connection = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    console.log("✅ Database connected successfully");
  } catch (error) {
    console.error("❌ Database connection failed:", error.message);

    process.exit(1); // stop server if DB fails
  }
};

export default db_connection;