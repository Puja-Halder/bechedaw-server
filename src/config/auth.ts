import { betterAuth } from "better-auth";
import { createAuthMiddleware } from "better-auth/api";
import { ObjectId } from "mongodb";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { authDatabase, authMongoClient } from "./authDatabase.js";
import { env } from "./env.js";

export const auth = betterAuth({
  appName: "Bechedaw",

  baseURL: env.BETTER_AUTH_URL,

  secret: env.BETTER_AUTH_SECRET,

  trustedOrigins: [env.CLIENT_URL],

  advanced: {
    useSecureCookies: true,
    defaultCookieAttributes: {
      sameSite: "none",
      secure: true,
      httpOnly: true,
      partitioned: true,
    },
    cookies: {
      session_token: {
        attributes: {
          sameSite: "none",
          secure: true,
          httpOnly: true,
          partitioned: true,
        },
      },
    },
  },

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

  hooks: {
    after: createAuthMiddleware(async (ctx) => {
      if (ctx.path !== "/sign-up/email") {
        return;
      }

      if (ctx.headers?.get("x-bechedaw-account-type") !== "seller") {
        return;
      }

      const userId = ctx.context.newSession?.user.id;

      if (!userId || !ObjectId.isValid(userId)) {
        return;
      }

      await authDatabase.collection("users").updateOne(
        { _id: new ObjectId(userId) },
        {
          $set: {
            role: "seller",
            sellerStatus: "pending",
            updatedAt: new Date(),
          },
        }
      );
    }),
  },
});