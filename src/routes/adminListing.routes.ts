import { Router } from "express";
import {
  getListings,
  reviewListing,
} from "../controllers/adminListing.controller.js";
import authenticate from "../middlewares/authenticate.js";
import requireActiveUser from "../middlewares/requireActiveUser.js";
import authorizeRoles from "../middlewares/authorizeRoles.js";
import validateRequest from "../middlewares/validateRequest.js";
import reviewListingValidator from "../validators/reviewListing.validator.js";

const router = Router();

router.use(authenticate);
router.use(requireActiveUser);
router.use(authorizeRoles("admin"));

router.get("/", getListings);

router.patch(
  "/:listingId",
  validateRequest(reviewListingValidator),
  reviewListing
);

export default router;