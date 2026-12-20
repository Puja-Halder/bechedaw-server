
import { Request, Response, NextFunction } from "express";
import reviewSellerApplication from "../services/reviewSellerApplication.service.js";
import sendResponse from "../utils/apiResponse.js";
import AppError from "../utils/appError.js";

const reviewApplication = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const adminId = res.locals.user?.id;
    const applicationId = req.params.applicationId;
    const { status, adminNote = "" } = req.body;

    if (!adminId) {
      throw new AppError("Authentication required", 401);
    }

    if (typeof applicationId !== "string") {
      throw new AppError("Invalid application ID", 400);
    }

    if (status !== "approved" && status !== "rejected") {
      throw new AppError(
        "Status must be either approved or rejected",
        400
      );
    }

    if (typeof adminNote !== "string") {
      throw new AppError("Admin note must be a string", 400);
    }

    const application = await reviewSellerApplication({
      applicationId,
      adminId,
      status,
      adminNote,
    });

    sendResponse(res, {
      message: `Seller application ${status} successfully`,
      data: application,
    });
  } catch (error) {
    next(error);
  }
};

export { reviewApplication };
