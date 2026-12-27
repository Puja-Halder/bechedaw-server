
import { ObjectId } from "mongodb";
import { authDatabase } from "../config/authDatabase.js";
import AppError from "../utils/appError.js";

const usersCollection = authDatabase.collection("users");

const getUserId = (userId: string): ObjectId => {
  if (!ObjectId.isValid(userId)) {
    throw new AppError("Invalid user ID.", 400);
  }

  return new ObjectId(userId);
};

const formatProfile = (user: Record<string, any>) => ({
  _id: user._id?.toString(),
  name: user.name,
  email: user.email,
  image: user.image || "",
  phone: user.phone || "",
  role: user.role,
  sellerStatus: user.sellerStatus || "not-applied",
  isBlocked: user.isBlocked ?? false,
  emailVerified: user.emailVerified ?? false,
  createdAt: user.createdAt,
  updatedAt: user.updatedAt,
});

export const getProfile = async (userId: string) => {
  const user = await usersCollection.findOne(
    { _id: getUserId(userId) },
    {
      projection: {
        name: 1,
        email: 1,
        image: 1,
        phone: 1,
        role: 1,
        sellerStatus: 1,
        isBlocked: 1,
        emailVerified: 1,
        createdAt: 1,
        updatedAt: 1,
      },
    }
  );

  if (!user) {
    throw new AppError("User profile not found.", 404);
  }

  return formatProfile(user);
};

interface UpdateProfileData {
  userId: string;
  name?: string;
  phone?: string;
}

export const updateProfile = async (data: UpdateProfileData) => {
  const { userId, name, phone } = data;

  const updates: Record<string, unknown> = {
    updatedAt: new Date(),
  };

  if (name !== undefined) {
    updates.name = name.trim();
  }

  if (phone !== undefined) {
    updates.phone = phone.trim();
  }

  const user = await usersCollection.findOneAndUpdate(
    { _id: getUserId(userId) },
    { $set: updates },
    {
      returnDocument: "after",
      projection: {
        name: 1,
        email: 1,
        image: 1,
        phone: 1,
        role: 1,
        sellerStatus: 1,
        isBlocked: 1,
        emailVerified: 1,
        createdAt: 1,
        updatedAt: 1,
      },
    }
  );

  if (!user) {
    throw new AppError("User profile not found.", 404);
  }

  return formatProfile(user);
};
