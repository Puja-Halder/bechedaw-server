
import { Router } from "express";
import {
  createListing,
  getListings,
  getCatalog,
  getListingById,
  getFeatured,
  getSellerListings,
} from "../controllers/listing.controller.js";
import authenticate from "../middlewares/authenticate.js";
import requireApprovedSeller from "../middlewares/requireApprovedSeller.js";
import validateRequest from "../middlewares/validateRequest.js";
import listingValidator from "../validators/listing.validator.js";

const router = Router();

router.get("/featured", getFeatured);

router.get("/my-listings", authenticate, getSellerListings);

router.get("/catalog", getCatalog);

router.get("/", getListings);

router.get("/:listingId", getListingById);

router.post(
  "/",
  authenticate,
  requireApprovedSeller,
  validateRequest(listingValidator),
  createListing
);

export default router;
