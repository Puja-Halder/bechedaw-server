import mongoose from "mongoose";
import { setServers } from "node:dns";
import { env } from "./env.js";

const connectDatabase = async (): Promise<void> => {
  if (!env.MONGODB_URI) {
    throw new Error("MONGODB_URI is missing from environment variables");
  }

  setServers(["8.8.8.8", "8.8.4.4"]);

  await mongoose.connect(env.MONGODB_URI, {
    dbName: "bechedaw",
  });

  console.log("MongoDB connected successfully");
  console.log(`Database: ${mongoose.connection.name}`);
};

export default connectDatabase;