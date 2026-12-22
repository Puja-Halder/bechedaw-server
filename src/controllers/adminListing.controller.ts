import type { Request, Response, NextFunction } from "express";
import {
  getAdminListings,
  reviewListing as reviewListingService,
} from "../services/adminListing.service.js";
import type { ListingStatus } from "../models/listing.model.js";

export const getListings = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const status =
      typeof req.query.status === "string"
        ? (req.query.status as ListingStatus)
        : undefined;

    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;

    const result = await getAdminListings({
      status,
      page,
      limit,
    });

    res.status(200).json({
      success: true,
      message: "Admin listings retrieved successfully.",
      data: result.listings,
      pagination: result.pagination,
    });
  } catch (error) {
    next(error);
  }
};

export const reviewListing = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const listing = await reviewListingService({
      listingId: String(req.params.listingId),
      status: req.body.status,
      rejectionReason: req.body.rejectionReason,
    });

    res.status(200).json({
      success: true,
      message: `Listing ${listing.status} successfully.`,
      data: listing,
    });
  } catch (error) {
    next(error);
  }
};