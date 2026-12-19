import { MongoClient } from "mongodb";
import { env } from "./env.js";

const authMongoClient = new MongoClient(env.MONGODB_URI);

const authDatabase = authMongoClient.db("bechedaw");

export const connectAuthDatabase = async (): Promise<void> => {
  await authMongoClient.connect();

  console.log("Better Auth MongoDB connected successfully");
  console.log(`Better Auth Database: ${authDatabase.databaseName}`);
};

export { authMongoClient, authDatabase };