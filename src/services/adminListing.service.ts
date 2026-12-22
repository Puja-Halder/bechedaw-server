import mongoose from "mongoose";
import Listing from "../models/listing.model.js";
import AppError from "../utils/appError.js";
import type { ListingStatus } from "../models/listing.model.js";

interface GetListingsOptions {
  status?: ListingStatus;
  page?: number;
  limit?: number;
}

interface ReviewListingData {
  listingId: string;
  status: "approved" | "rejected";
  rejectionReason?: string;
}

export const getAdminListings = async (
  options: GetListingsOptions
) => {
  const page = Math.max(1, Number(options.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(options.limit) || 10));
  const skip = (page - 1) * limit;

  const filter: { status?: ListingStatus } = {};

  if (options.status) {
    filter.status = options.status;
  }

  const [listings, total] = await Promise.all([
    Listing.find(filter)
      .populate("category", "name slug")
      .populate("seller", "name email phone")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),

    Listing.countDocuments(filter),
  ]);

  return {
    listings,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
};

export const reviewListing = async (
  data: ReviewListingData
) => {
  const { listingId, status, rejectionReason = "" } = data;

  if (!mongoose.isValidObjectId(listingId)) {
    throw new AppError("Invalid listing ID", 400);
  }

  const listing = await Listing.findById(listingId);

  if (!listing) {
    throw new AppError("Listing not found", 404);
  }

  if (listing.status !== "pending") {
    throw new AppError(
      "This listing has already been reviewed",
      400
    );
  }

  if (status === "rejected" && !rejectionReason.trim()) {
    throw new AppError(
      "A rejection reason is required",
      400
    );
  }

  listing.status = status;
  listing.rejectionReason =
    status === "rejected" ? rejectionReason.trim() : "";

  await listing.save();

  return listing;
};