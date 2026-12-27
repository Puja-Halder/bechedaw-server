
import { Request, Response, NextFunction } from "express";
import {
  createListing as createListingService,
  getPublicListings,
  getCatalogListings,
  getListingById as getListingByIdService,
  getFeaturedListings,
  getSellerListings as getSellerListingsService,
  CatalogQuery,
} from "../services/listing.service.js";

const createListing = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const user = res.locals.user;

    const listing = await createListingService(req.body, user.id);

    res.status(201).json({
      success: true,
      message: "Listing submitted for admin review successfully.",
      data: listing,
    });
  } catch (error) {
    next(error);
  }
};

const getListings = async (
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const listings = await getPublicListings();

    res.status(200).json({
      success: true,
      message: "Listings retrieved successfully",
      data: listings,
    });
  } catch (error) {
    next(error);
  }
};

const getCatalog = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const filters: CatalogQuery = {
      search: typeof req.query.search === "string" ? req.query.search : undefined,
      category: typeof req.query.category === "string" ? req.query.category : undefined,
      minPrice: typeof req.query.minPrice === "string" ? req.query.minPrice : undefined,
      maxPrice: typeof req.query.maxPrice === "string" ? req.query.maxPrice : undefined,
      condition: typeof req.query.condition === "string" ? req.query.condition : undefined,
      location: typeof req.query.location === "string" ? req.query.location : undefined,
      division: typeof req.query.division === "string" ? req.query.division : undefined,
      district: typeof req.query.district === "string" ? req.query.district : undefined,
      area: typeof req.query.area === "string" ? req.query.area : undefined,
      sort: typeof req.query.sort === "string" ? req.query.sort : undefined,
      page: typeof req.query.page === "string" ? req.query.page : undefined,
      limit: typeof req.query.limit === "string" ? req.query.limit : undefined,
    };

    const result = await getCatalogListings(filters);

    res.status(200).json({
      success: true,
      message: "Product catalog retrieved successfully.",
      data: result.listings,
      pagination: result.pagination,
    });
  } catch (error) {
    next(error);
  }
};

const getListingById = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const listing = await getListingByIdService(
      req.params.listingId as string
    );

    res.status(200).json({
      success: true,
      message: "Listing retrieved successfully.",
      data: listing,
    });
  } catch (error) {
    next(error);
  }
};

const getFeatured = async (
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const listings = await getFeaturedListings();

    res.status(200).json({
      success: true,
      message: "Featured listings retrieved successfully",
      data: listings,
    });
  } catch (error) {
    next(error);
  }
};

const getSellerListings = async (
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const user = res.locals.user;

    const listings = await getSellerListingsService(user.id);

    res.status(200).json({
      success: true,
      message: "Your listings retrieved successfully.",
      data: listings,
    });
  } catch (error) {
    next(error);
  }
};

export {
  createListing,
  getListings,
  getCatalog,
  getListingById,
  getFeatured,
  getSellerListings,
};
