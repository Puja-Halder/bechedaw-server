import type { Request, Response, NextFunction } from "express";
import { getAdminAnalytics } from "../services/adminAnalytics.service.js";

export const getAnalytics = async (
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const analytics = await getAdminAnalytics();

    res.status(200).json({
      success: true,
      message: "Admin analytics retrieved successfully.",
      data: analytics,
    });
  } catch (error) {
    next(error);
  }
};