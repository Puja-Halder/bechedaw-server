
import { Router } from "express";
import authenticate from "../middlewares/authenticate.js";
import requireActiveUser from "../middlewares/requireActiveUser.js";
import validateRequest from "../middlewares/validateRequest.js";
import profileValidator from "../validators/profile.validator.js";
import {
  getProfile,
  updateProfile,
} from "../controllers/profile.controller.js";

const router = Router();

router.use(authenticate);
router.use(requireActiveUser);

router.get("/", getProfile);
router.patch("/", validateRequest(profileValidator), updateProfile);

export default router;
