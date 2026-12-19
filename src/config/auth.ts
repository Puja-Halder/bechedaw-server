import { betterAuth } from "better-auth";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { authDatabase, authMongoClient } from "./authDatabase.js";
import { env } from "./env.js";

export const auth = betterAuth({
  appName: "Bechedaw",

  baseURL: env.BETTER_AUTH_URL,

  secret: env.BETTER_AUTH_SECRET,

  trustedOrigins: [env.CLIENT_URL],

  database: mongodbAdapter(authDatabase, {
    client: authMongoClient,
  }),

  emailAndPassword: {
    enabled: true,
    requireEmailVerification: false,
  },

  user: {
    modelName: "users",
    additionalFields: {
      phone: {
        type: "string",
        required: false,
        input: true,
      },
      role: {
        type: ["user", "seller", "admin"],
        required: false,
        defaultValue: "user",
        input: false,
      },
      sellerStatus: {
        type: ["not-applied", "pending", "approved", "rejected"],
        required: false,
        defaultValue: "not-applied",
        input: false,
      },
      isBlocked: {
        type: "boolean",
        required: false,
        defaultValue: false,
        input: false,
      },
    },
  },
});