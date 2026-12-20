
import { Router } from "express";
import authenticate from "../middlewares/authenticate.js";
import requireActiveUser from "../middlewares/requireActiveUser.js";
import authorizeRoles from "../middlewares/authorizeRoles.js";
import validateRequest from "../middlewares/validateRequest.js";
import { getApplications } from "../controllers/adminSellerApplication.controller.js";
import { reviewApplication } from "../controllers/reviewSellerApplication.controller.js";
import reviewSellerApplicationValidator from "../validators/reviewSellerApplication.validator.js";

const router = Router();

router.use(authenticate);
router.use(requireActiveUser);
router.use(authorizeRoles("admin"));

router.get("/", getApplications);

router.patch(
  "/:applicationId",
  validateRequest(reviewSellerApplicationValidator),
  reviewApplication
);

export default router;
