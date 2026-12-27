
import { Request, Response, NextFunction } from "express";
import {
  initiatePayment,
  processPaymentCallback,
  failPayment,
} from "../services/payment.service.js";

const getClientUrl = () =>
  (process.env.CLIENT_URL || "").replace(/\/$/, "");

const createPayment = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const buyer = res.locals.user;

    const result = await initiatePayment(req.body.orderIds, buyer.id);

    res.status(201).json({
      success: true,
      message: "Payment session created successfully.",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const paymentSuccess = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const transactionId = String(req.body.tran_id || "");
    const validationId = String(req.body.val_id || "");

    if (!transactionId || !validationId) {
      res.redirect(`${getClientUrl()}/payment/failed`);
      return;
    }

    await processPaymentCallback(transactionId, validationId);

    res.redirect(
      `${getClientUrl()}/payment/success?transactionId=${encodeURIComponent(
        transactionId
      )}`
    );
  } catch (error) {
    next(error);
  }
};

const paymentFail = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const transactionId = String(req.body.tran_id || "");

    if (transactionId) {
      const result = await failPayment(transactionId, "failed");

      if (result === "success") {
        res.redirect(
          `${getClientUrl()}/payment/success?transactionId=${encodeURIComponent(
            transactionId
          )}`
        );
        return;
      }
    }

    res.redirect(`${getClientUrl()}/payment/failed`);
  } catch (error) {
    next(error);
  }
};

const paymentCancel = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const transactionId = String(req.body.tran_id || "");

    if (transactionId) {
      const result = await failPayment(transactionId, "cancelled");

      if (result === "success") {
        res.redirect(
          `${getClientUrl()}/payment/success?transactionId=${encodeURIComponent(
            transactionId
          )}`
        );
        return;
      }
    }

    res.redirect(`${getClientUrl()}/payment/cancelled`);
  } catch (error) {
    next(error);
  }
};

const paymentIPN = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const transactionId = String(req.body.tran_id || "");
    const validationId = String(req.body.val_id || "");

    if (!transactionId || !validationId) {
      res.status(400).json({
        success: false,
        message: "Invalid IPN payload.",
      });
      return;
    }

    await processPaymentCallback(transactionId, validationId);

    res.status(200).json({
      success: true,
      message: "IPN processed successfully.",
    });
  } catch (error) {
    next(error);
  }
};

export {
  createPayment,
  paymentSuccess,
  paymentFail,
  paymentCancel,
  paymentIPN,
};
