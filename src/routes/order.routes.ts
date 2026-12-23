import { Router } from "express";
import {
  createOrder,
  getMyOrders,
  getMyOrderById,
} from "../controllers/order.controller.js";
import authenticate from "../middlewares/authenticate.js";
import validateRequest from "../middlewares/validateRequest.js";
import orderValidator from "../validators/order.validator.js";

const router = Router();

router.use(authenticate);

router.get("/my-orders", getMyOrders);

router.get("/my-orders/:orderId", getMyOrderById);

router.post(
  "/",
  validateRequest(orderValidator),
  createOrder
);

export default router;