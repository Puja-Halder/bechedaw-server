
import { Router } from "express";
import authenticate from "../middlewares/authenticate.js";
import requireActiveUser from "../middlewares/requireActiveUser.js";
import authorizeRoles from "../middlewares/authorizeRoles.js";
import { getApplications } from "../controllers/adminSellerApplication.controller.js";

const router = Router();

router.use(authenticate);
router.use(requireActiveUser);
router.use(authorizeRoles("admin"));

router.get("/", getApplications);

export default router;
