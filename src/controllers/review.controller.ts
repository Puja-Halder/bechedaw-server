import type { Request, Response, NextFunction } from "express";
import {
  createReview,
  getListingReviews,
  getReviewEligibility,
} from "../services/review.service.js";
import { createReviewSchema } from "../validators/review.validator.js";
import AppError from "../utils/appError.js";

const getListingReviewsController = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const listingId = String(req.params.listingId || "");

    const result = await getListingReviews(listingId);

    res.status(200).json({
      success: true,
      message: "Reviews retrieved successfully.",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const getReviewEligibilityController = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const listingId = String(req.params.listingId || "");
    const buyerId = res.locals.user.id;

    const result = await getReviewEligibility(listingId, buyerId);

    res.status(200).json({
      success: true,
      message: "Review eligibility retrieved successfully.",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const createReviewController = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const parsed = createReviewSchema.safeParse(req.body);

    if (!parsed.success) {
      throw new AppError(
        parsed.error.issues[0]?.message || "Invalid review data.",
        400
      );
    }

    const buyerId = res.locals.user.id;

    const review = await createReview(parsed.data, buyerId);

    res.status(201).json({
      success: true,
      message: "Your review has been submitted for approval.",
      data: review,
    });
  } catch (error) {
    next(error);
  }
};

export {
  getListingReviewsController,
  getReviewEligibilityController,
  createReviewController,
};