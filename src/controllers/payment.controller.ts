import { Request, Response, NextFunction } from "express";
import {
  initiatePayment,
  processPaymentCallback,
  failPayment,
} from "../services/payment.service.js";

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
      res.redirect(`${process.env.CLIENT_URL}/payment/failed`);
      return;
    }

    await processPaymentCallback(transactionId, validationId);

    res.redirect(
      `${process.env.CLIENT_URL}/payment/success?transactionId=${encodeURIComponent(
        transactionId
      )}`
    );
  } catch (error) {
    next(error);
  }
};

const paymentFail = async (
  req: Request,
  res: Response
): Promise<void> => {
  const transactionId = String(req.body.tran_id || "");

  if (transactionId) {
    await failPayment(transactionId, "failed");
  }

  res.redirect(`${process.env.CLIENT_URL}/payment/failed`);
};

const paymentCancel = async (
  req: Request,
  res: Response
): Promise<void> => {
  const transactionId = String(req.body.tran_id || "");

  if (transactionId) {
    await failPayment(transactionId, "cancelled");
  }

  res.redirect(`${process.env.CLIENT_URL}/payment/cancelled`);
};

const paymentIPN = async (
  req: Request,
  res: Response
): Promise<void> => {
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
};

export {
  createPayment,
  paymentSuccess,
  paymentFail,
  paymentCancel,
  paymentIPN,
};