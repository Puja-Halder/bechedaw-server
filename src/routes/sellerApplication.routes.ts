
import { Router } from "express";
import authenticate from "../middlewares/authenticate.js";
import requireActiveUser from "../middlewares/requireActiveUser.js";
import validateRequest from "../middlewares/validateRequest.js";
import sellerApplicationValidator from "../validators/sellerApplication.validator.js";
import { submitSellerApplication } from "../controllers/sellerApplication.controller.js";

const router = Router();

router.post(
  "/",
  authenticate,
  requireActiveUser,
  validateRequest(sellerApplicationValidator),
  submitSellerApplication
);

export default router;
