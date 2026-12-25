
import mongoose from "mongoose";
import Listing from "../models/listing.model.js";
import Category from "../models/category.model.js";
import AppError from "../utils/appError.js";

type CreateListingData = {
  title: string;
  description: string;
  price: number;
  originalPrice?: number;
  category: string;
  images: string[];
  condition: "new" | "like-new" | "good" | "fair";
  location: {
    division: string;
    district: string;
    area: string;
  };
};

const generateSlug = (title: string) => {
  const baseSlug = title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

  return `${baseSlug}-${new mongoose.Types.ObjectId().toString()}`;
};

const createListing = async (
  data: CreateListingData,
  sellerId: string
) => {
  const category = await Category.findOne({
    _id: data.category,
    isActive: true,
  });

  if (!category) {
    throw new AppError("Selected category does not exist or is inactive.", 400);
  }

  const listing = await Listing.create({
    title: data.title,
    slug: generateSlug(data.title),
    description: data.description,
    price: data.price,
    originalPrice: data.originalPrice,
    category: category._id,
    seller: sellerId,
    images: data.images,
    condition: data.condition,
    location: data.location,
    status: "pending",
    isFeatured: false,
  });

  return listing;
};

const getPublicListings = async () => {
  const listings = await Listing.find({ status: "approved" })
    .populate("category", "name slug")
    .populate("seller", "name image")
    .sort({ createdAt: -1 })
    .lean();

  return listings;
};

const getCatalogListings = async () => {
  const listings = await Listing.find({
    status: { $in: ["approved", "sold"] },
  })
    .populate("category", "name slug")
    .populate("seller", "name image")
    .sort({ createdAt: -1 })
    .lean();

  return listings;
};

const getListingById = async (listingId: string) => {
  if (!mongoose.Types.ObjectId.isValid(listingId)) {
    throw new AppError("Invalid listing ID.", 400);
  }

  const listing = await Listing.findOne({
    _id: listingId,
    status: { $in: ["approved", "sold"] },
  })
    .populate("category", "name slug")
    .populate("seller", "name image")
    .lean();

  if (!listing) {
    throw new AppError("Listing not found.", 404);
  }

  return listing;
};

const getFeaturedListings = async () => {
  const listings = await Listing.find({
    status: "approved",
    isFeatured: true,
  })
    .populate("category", "name slug")
    .populate("seller", "name image")
    .sort({ createdAt: -1 })
    .limit(8)
    .lean();

  return listings;
};

const getSellerListings = async (sellerId: string) => {
  const listings = await Listing.find({
    seller: sellerId,
  })
    .populate("category", "name slug")
    .sort({ createdAt: -1 })
    .lean();

  return listings;
};

export {
  createListing,
  getPublicListings,
  getCatalogListings,
  getListingById,
  getFeaturedListings,
  getSellerListings,
};
