import type { Request, Response, NextFunction } from "express";
import {
  getAdminReviews,
  moderateReview,
} from "../services/review.service.js";
import { moderateReviewSchema } from "../validators/review.validator.js";
import AppError from "../utils/appError.js";

const getAdminReviewsController = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const status =
      typeof req.query.status === "string"
        ? req.query.status
        : undefined;

    const reviews = await getAdminReviews(status);

    res.status(200).json({
      success: true,
      message: "Reviews retrieved successfully.",
      data: reviews,
    });
  } catch (error) {
    next(error);
  }
};

const moderateReviewController = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const parsed = moderateReviewSchema.safeParse(req.body);

    if (!parsed.success) {
      throw new AppError(
        parsed.error.issues[0]?.message || "Invalid moderation status.",
        400
      );
    }

    const reviewId = String(req.params.reviewId || "");

    const review = await moderateReview(
      reviewId,
      parsed.data.status
    );

    res.status(200).json({
      success: true,
      message: `Review ${parsed.data.status} successfully.`,
      data: review,
    });
  } catch (error) {
    next(error);
  }
};

export {
  getAdminReviewsController,
  moderateReviewController,
};