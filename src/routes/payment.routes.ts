import { Router } from "express";
import {
  createPayment,
  paymentSuccess,
  paymentFail,
  paymentCancel,
  paymentIPN,
} from "../controllers/payment.controller.js";
import authenticate from "../middlewares/authenticate.js";

const router = Router();

router.post("/initiate", authenticate, createPayment);

router.post("/success", paymentSuccess);
router.post("/fail", paymentFail);
router.post("/cancel", paymentCancel);
router.post("/ipn", paymentIPN);

export default router;