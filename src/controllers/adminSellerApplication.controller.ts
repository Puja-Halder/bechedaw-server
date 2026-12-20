
import { Request, Response, NextFunction } from "express";
import getSellerApplications from "../services/adminSellerApplication.service.js";
import sendResponse from "../utils/apiResponse.js";
import AppError from "../utils/appError.js";
import { ApplicationStatus } from "../models/sellerApplication.model.js";

const getApplications = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { status, page, limit } = req.query;

    const allowedStatuses: ApplicationStatus[] = [
      "pending",
      "approved",
      "rejected",
    ];

    if (
      status &&
      (typeof status !== "string" ||
        !allowedStatuses.includes(status as ApplicationStatus))
    ) {
      throw new AppError("Invalid application status", 400);
    }

    const result = await getSellerApplications({
      status: status as ApplicationStatus | undefined,
      page: Number(page) || 1,
      limit: Number(limit) || 10,
    });

    sendResponse(res, {
      message: "Seller applications retrieved successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export { getApplications };
