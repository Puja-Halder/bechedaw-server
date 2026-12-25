import type { Request, Response, NextFunction } from "express";
import {
  getAdminUsers,
  updateAdminUserStatus,
} from "../services/adminUser.service.js";

type UserRole = "user" | "seller" | "admin";

export const getUsers = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const role =
      typeof req.query.role === "string" &&
      ["user", "seller", "admin"].includes(req.query.role)
        ? (req.query.role as UserRole)
        : undefined;

    const search =
      typeof req.query.search === "string"
        ? req.query.search
        : undefined;

    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;

    const result = await getAdminUsers({
      search,
      role,
      page,
      limit,
    });

    res.status(200).json({
      success: true,
      message: "Users retrieved successfully.",
      data: result.users,
      pagination: result.pagination,
    });
  } catch (error) {
    next(error);
  }
};

export const updateUserStatus = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const user = await updateAdminUserStatus({
      userId: String(req.params.userId),
      isBlocked: req.body.isBlocked,
      adminId: String(res.locals.user.id),
    });

    res.status(200).json({
      success: true,
      message: user.isBlocked
        ? "User blocked successfully."
        : "User unblocked successfully.",
      data: user,
    });
  } catch (error) {
    next(error);
  }
};