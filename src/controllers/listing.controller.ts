
import { Request, Response, NextFunction } from "express";
import {
  createListing as createListingService,
  getPublicListings,
  getCatalogListings,
  getListingById as getListingByIdService,
  getFeaturedListings,
  getSellerListings as getSellerListingsService,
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
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const listings = await getCatalogListings();

    res.status(200).json({
      success: true,
      message: "Product catalog retrieved successfully.",
      data: listings,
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
