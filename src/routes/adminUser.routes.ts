import { Router } from "express";
import {
  getUsers,
  updateUserStatus,
} from "../controllers/adminUser.controller.js";
import authenticate from "../middlewares/authenticate.js";
import requireActiveUser from "../middlewares/requireActiveUser.js";
import authorizeRoles from "../middlewares/authorizeRoles.js";

const router = Router();

router.use(authenticate);
router.use(requireActiveUser);
router.use(authorizeRoles("admin"));

router.get("/", getUsers);
router.patch("/:userId", updateUserStatus);

export default router;