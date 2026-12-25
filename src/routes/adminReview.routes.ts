import { Router } from "express";
import {
  getAdminReviewsController,
  moderateReviewController,
} from "../controllers/adminReview.controller.js";
import authenticate from "../middlewares/authenticate.js";
import requireActiveUser from "../middlewares/requireActiveUser.js";
import authorizeRoles from "../middlewares/authorizeRoles.js";

const router = Router();

router.use(authenticate);
router.use(requireActiveUser);
router.use(authorizeRoles("admin"));

router.get("/", getAdminReviewsController);
router.patch("/:reviewId", moderateReviewController);

export default router;