import { Router } from "express";
import {
  getListingReviewsController,
  getReviewEligibilityController,
  createReviewController,
} from "../controllers/review.controller.js";
import authenticate from "../middlewares/authenticate.js";
import requireActiveUser from "../middlewares/requireActiveUser.js";

const router = Router();

router.get("/listing/:listingId", getListingReviewsController);

router.get(
  "/eligibility/:listingId",
  authenticate,
  requireActiveUser,
  getReviewEligibilityController
);

router.post(
  "/",
  authenticate,
  requireActiveUser,
  createReviewController
);

export default router;