import { ObjectId } from "mongodb";
import { authDatabase } from "../config/authDatabase.js";
import AppError from "../utils/appError.js";

type UserRole = "user" | "seller" | "admin";

interface GetUsersOptions {
  search?: string;
  role?: UserRole;
  page?: number;
  limit?: number;
}

export const getAdminUsers = async (options: GetUsersOptions) => {
  const page = Math.max(1, Number(options.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(options.limit) || 10));
  const skip = (page - 1) * limit;

  const filter: Record<string, unknown> = {};

  if (options.role) {
    filter.role = options.role;
  }

  if (options.search?.trim()) {
    const search = options.search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

    filter.$or = [
      { name: { $regex: search, $options: "i" } },
      { email: { $regex: search, $options: "i" } },
    ];
  }

  const usersCollection = authDatabase.collection("users");

  const [users, total] = await Promise.all([
    usersCollection
      .find(filter)
      .project({
        _id: 1,
        name: 1,
        email: 1,
        image: 1,
        phone: 1,
        role: 1,
        sellerStatus: 1,
        isBlocked: 1,
        createdAt: 1,
      })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .toArray(),

    usersCollection.countDocuments(filter),
  ]);

  return {
    users: users.map((user) => ({
      ...user,
      _id: user._id instanceof ObjectId ? user._id.toString() : user._id,
    })),
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
};

interface UpdateUserStatusData {
  userId: string;
  isBlocked: boolean;
  adminId: string;
}

export const updateAdminUserStatus = async (
  data: UpdateUserStatusData
) => {
  const { userId, isBlocked, adminId } = data;

  if (!ObjectId.isValid(userId)) {
    throw new AppError("Invalid user ID.", 400);
  }

  if (userId === adminId) {
    throw new AppError("You cannot block your own account.", 400);
  }

  const usersCollection = authDatabase.collection("users");

  const result = await usersCollection.findOneAndUpdate(
    { _id: new ObjectId(userId) },
    {
      $set: {
        isBlocked,
        updatedAt: new Date(),
      },
    },
    { returnDocument: "after" }
  );

  if (!result) {
    throw new AppError("User not found.", 404);
  }

  return {
    _id: result._id.toString(),
    name: result.name,
    email: result.email,
    role: result.role,
    isBlocked: result.isBlocked ?? false,
  };
};