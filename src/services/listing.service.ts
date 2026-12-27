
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

export type CatalogQuery = {
  search?: string;
  category?: string;
  minPrice?: string;
  maxPrice?: string;
  condition?: string;
  location?: string;
  division?: string;
  district?: string;
  area?: string;
  sort?: string;
  page?: string;
  limit?: string;
};

const generateSlug = (title: string) => {
  const baseSlug = title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

  return `${baseSlug}-${new mongoose.Types.ObjectId().toString()}`;
};

const escapeRegex = (value: string) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const parseNumber = (
  value: string | undefined,
  fieldName: string
): number | undefined => {
  if (value === undefined || value.trim() === "") {
    return undefined;
  }

  const parsed = Number(value);

  if (!Number.isFinite(parsed) || parsed < 0) {
    throw new AppError(`${fieldName} must be a valid non-negative number.`, 400);
  }

  return parsed;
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

const getCatalogListings = async (filters: CatalogQuery = {}) => {
  const page = Number(filters.page ?? 1);
  const limit = Number(filters.limit ?? 12);

  if (!Number.isInteger(page) || page < 1) {
    throw new AppError("Page must be a positive integer.", 400);
  }

  if (!Number.isInteger(limit) || limit < 1 || limit > 50) {
    throw new AppError("Limit must be between 1 and 50.", 400);
  }

  const minPrice = parseNumber(filters.minPrice, "Minimum price");
  const maxPrice = parseNumber(filters.maxPrice, "Maximum price");

  if (
    minPrice !== undefined &&
    maxPrice !== undefined &&
    minPrice > maxPrice
  ) {
    throw new AppError(
      "Minimum price cannot be greater than maximum price.",
      400
    );
  }

  const allowedConditions = ["new", "like-new", "good", "fair"];

  if (
    filters.condition &&
    !allowedConditions.includes(filters.condition)
  ) {
    throw new AppError("Invalid product condition.", 400);
  }

  const allowedSorts = [
    "newest",
    "price-asc",
    "price-desc",
    "popular",
    "title-asc",
  ];

  const sortOption = filters.sort || "newest";

  if (!allowedSorts.includes(sortOption)) {
    throw new AppError("Invalid sorting option.", 400);
  }

  const query: Record<string, any> = {
    status: { $in: ["approved", "sold"] },
  };

  if (filters.search?.trim()) {
    const searchRegex = new RegExp(
      escapeRegex(filters.search.trim()),
      "i"
    );

    query.$or = [
      { title: searchRegex },
      { description: searchRegex },
    ];
  }

  if (filters.category?.trim()) {
    const categoryValue = filters.category.trim();

    let category;

    if (mongoose.Types.ObjectId.isValid(categoryValue)) {
      category = await Category.findOne({
        _id: categoryValue,
        isActive: true,
      }).select("_id");
    } else {
      category = await Category.findOne({
        isActive: true,
        $or: [
          { name: new RegExp(`^${escapeRegex(categoryValue)}$`, "i") },
          { slug: categoryValue.toLowerCase() },
        ],
      }).select("_id");
    }

    if (!category) {
      return {
        listings: [],
        pagination: {
          total: 0,
          page,
          limit,
          totalPages: 0,
          hasNextPage: false,
          hasPreviousPage: false,
        },
      };
    }

    query.category = category._id;
  }

  if (minPrice !== undefined || maxPrice !== undefined) {
    query.price = {};

    if (minPrice !== undefined) {
      query.price.$gte = minPrice;
    }

    if (maxPrice !== undefined) {
      query.price.$lte = maxPrice;
    }
  }

  if (filters.condition) {
    query.condition = filters.condition;
  }

  if (filters.division?.trim()) {
    query["location.division"] = new RegExp(
      escapeRegex(filters.division.trim()),
      "i"
    );
  }

  if (filters.district?.trim()) {
    query["location.district"] = new RegExp(
      escapeRegex(filters.district.trim()),
      "i"
    );
  }

  if (filters.area?.trim()) {
    query["location.area"] = new RegExp(
      escapeRegex(filters.area.trim()),
      "i"
    );
  }

  if (filters.location?.trim()) {
    const locationRegex = new RegExp(
      escapeRegex(filters.location.trim()),
      "i"
    );

    query.$and = [
      ...(query.$and || []),
      {
        $or: [
          { "location.division": locationRegex },
          { "location.district": locationRegex },
          { "location.area": locationRegex },
        ],
      },
    ];
  }

  let sort: Record<string, 1 | -1> = {
    createdAt: -1,
  };

  switch (sortOption) {
    case "price-asc":
      sort = { price: 1, createdAt: -1 };
      break;

    case "price-desc":
      sort = { price: -1, createdAt: -1 };
      break;

    case "popular":
      sort = { views: -1, createdAt: -1 };
      break;

    case "title-asc":
      sort = { title: 1 };
      break;

    case "newest":
    default:
      sort = { createdAt: -1 };
      break;
  }

  const skip = (page - 1) * limit;

  const [listings, total] = await Promise.all([
    Listing.find(query)
      .populate("category", "name slug")
      .populate("seller", "name image")
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .lean(),

    Listing.countDocuments(query),
  ]);

  const totalPages = Math.ceil(total / limit);

  return {
    listings,
    pagination: {
      total,
      page,
      limit,
      totalPages,
      hasNextPage: page < totalPages,
      hasPreviousPage: page > 1,
    },
  };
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
