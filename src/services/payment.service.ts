
import mongoose from "mongoose";
import { randomUUID } from "crypto";
import Payment from "../models/payment.model.js";
import Order from "../models/order.model.js";
import Listing from "../models/listing.model.js";
import User from "../models/user.model.js";
import AppError from "../utils/appError.js";
import {
  createSSLCommerzSession,
  validateSSLCommerzPayment,
  querySSLCommerzTransaction,
} from "./sslcommerz.service.js";

const releaseFailedPaymentReservations = async (
  orderIds: string[],
  buyerId: string,
  paymentId?: string
) => {
  const session = await mongoose.startSession();

  try {
    await session.withTransaction(async () => {
      const orders = await Order.find({
        _id: { $in: orderIds },
        buyer: buyerId,
        paymentStatus: "pending",
      }).session(session);

      const listingIds = orders.flatMap((order) =>
        order.items.map((item) => item.listing)
      );

      await Order.updateMany(
        {
          _id: { $in: orderIds },
          buyer: buyerId,
          paymentStatus: "pending",
        },
        {
          $set: {
            paymentStatus: "failed",
            orderStatus: "cancelled",
          },
        },
        { session }
      );

      if (listingIds.length) {
        await Listing.updateMany(
          {
            _id: { $in: listingIds },
            reservedBy: buyerId,
          },
          {
            $unset: {
              reservedBy: 1,
              reservedUntil: 1,
            },
          },
          { session }
        );
      }

      if (paymentId) {
        await Payment.updateOne(
          { _id: paymentId, status: "pending" },
          { $set: { status: "failed" } },
          { session }
        );
      }
    });
  } finally {
    await session.endSession();
  }
};

export const initiatePayment = async (
  orderIds: string[],
  buyerId: string
) => {
  if (!orderIds.length) {
    throw new AppError("No orders provided.", 400);
  }

  const uniqueOrderIds = [...new Set(orderIds)];

  if (uniqueOrderIds.some((id) => !mongoose.Types.ObjectId.isValid(id))) {
    throw new AppError("Invalid order ID.", 400);
  }

  const orders = await Order.find({
    _id: { $in: uniqueOrderIds },
    buyer: buyerId,
    paymentStatus: "pending",
  });

  if (orders.length !== uniqueOrderIds.length) {
    throw new AppError("One or more pending orders were not found.", 404);
  }

  const buyer = await User.findById(buyerId);

  if (!buyer || buyer.isBlocked) {
    throw new AppError("Buyer account is unavailable.", 403);
  }

  const amount = orders.reduce(
    (total, order) => total + order.totalAmount,
    0
  );

  if (amount <= 0) {
    throw new AppError("Invalid payment amount.", 400);
  }

  const transactionId = `BD-${Date.now()}-${randomUUID()
    .slice(0, 12)
    .toUpperCase()}`;

  let paymentId: string | undefined;

  try {
    const payment = await Payment.create({
      orders: orders.map((order) => order._id),
      buyer: buyer._id,
      transactionId,
      amount,
      currency: "BDT",
      paymentMethod: "sslcommerz",
      status: "pending",
    });

    paymentId = payment._id.toString();

    const firstOrder = orders[0];

    const gatewayUrl = await createSSLCommerzSession({
      transactionId,
      amount,
      customerName: firstOrder.shippingAddress.name,
      customerEmail: buyer.email,
      customerPhone: firstOrder.shippingAddress.phone,
      address: firstOrder.shippingAddress.address,
      district: firstOrder.shippingAddress.district,
    });

    return {
      paymentId: payment._id,
      transactionId,
      amount,
      gatewayUrl,
    };
  } catch (error) {
    try {
      await releaseFailedPaymentReservations(
        uniqueOrderIds,
        buyerId,
        paymentId
      );
    } catch (cleanupError) {
      console.error(
        "Failed to release reservations after payment initiation failure:",
        cleanupError
      );
    }

    throw error;
  }
};

export const processPaymentCallback = async (
  transactionId: string,
  validationId: string
) => {
  const payment = await Payment.findOne({ transactionId });

  if (!payment) {
    throw new AppError("Payment not found.", 404);
  }

  if (payment.status === "success") {
    return payment;
  }

  const validation = await validateSSLCommerzPayment(validationId);

  const valid =
    ["VALID", "VALIDATED"].includes(validation.status) &&
    validation.tran_id === payment.transactionId &&
    validation.currency === "BDT" &&
    Number(validation.amount) === payment.amount &&
    validation.risk_level !== "1";

  if (!valid) {
    throw new AppError("Payment verification failed.", 400);
  }

  const session = await mongoose.startSession();

  try {
    await session.withTransaction(async () => {
      const currentPayment = await Payment.findById(payment._id).session(session);

      if (!currentPayment) {
        throw new AppError("Payment not found.", 404);
      }

      if (currentPayment.status === "success") {
        return;
      }

      const orders = await Order.find({
        _id: { $in: currentPayment.orders },
      }).session(session);

      if (orders.length !== currentPayment.orders.length) {
        throw new AppError("Payment orders could not be found.", 404);
      }

      for (const order of orders) {
        if (order.paymentStatus !== "pending") {
          throw new AppError("An order is no longer awaiting payment.", 409);
        }

        for (const item of order.items) {
          const listing = await Listing.findOneAndUpdate(
            {
              _id: item.listing,
              status: "approved",
              reservedBy: currentPayment.buyer,
            },
            {
              $set: { status: "sold" },
              $unset: { reservedBy: 1, reservedUntil: 1 },
            },
            { new: true, session }
          );

          if (!listing) {
            throw new AppError(
              "A reserved product is no longer available.",
              409
            );
          }
        }

        order.paymentStatus = "paid";
        order.orderStatus = "confirmed";
        await order.save({ session });
      }

      currentPayment.status = "success";
      currentPayment.verifiedAt = new Date();
      currentPayment.gatewayResponse = validation;
      await currentPayment.save({ session });
    });

    return Payment.findById(payment._id);
  } finally {
    await session.endSession();
  }
};

export const failPayment = async (
  transactionId: string,
  requestedStatus: "failed" | "cancelled"
): Promise<"success" | "failed" | "pending" | "not_found"> => {
  const payment = await Payment.findOne({ transactionId });

  if (!payment) {
    return "not_found";
  }

  if (payment.status === "success") {
    return "success";
  }

  if (payment.status === "failed" || payment.status === "cancelled") {
    return "failed";
  }

  const gatewayTransaction =
    await querySSLCommerzTransaction(transactionId);

  if (
    gatewayTransaction.tran_id !== payment.transactionId ||
    gatewayTransaction.currency !== payment.currency ||
    Number(gatewayTransaction.amount) !== payment.amount
  ) {
    throw new AppError(
      "SSLCommerz transaction details do not match our payment record.",
      400
    );
  }

  if (
    gatewayTransaction.status === "VALID" ||
    gatewayTransaction.status === "VALIDATED"
  ) {
    if (!gatewayTransaction.val_id) {
      throw new AppError(
        "SSLCommerz did not provide a validation ID.",
        502
      );
    }

    await processPaymentCallback(
      transactionId,
      gatewayTransaction.val_id
    );

    return "success";
  }

  if (gatewayTransaction.status === "PENDING") {
    return "pending";
  }

  if (gatewayTransaction.status !== "FAILED") {
    throw new AppError(
      "SSLCommerz returned an unsupported transaction status.",
      502
    );
  }

  const session = await mongoose.startSession();

  try {
    await session.withTransaction(async () => {
      const currentPayment = await Payment.findById(payment._id).session(session);

      if (!currentPayment) {
        throw new AppError("Payment not found.", 404);
      }

      if (currentPayment.status === "success") {
        return;
      }

      if (
        currentPayment.status === "failed" ||
        currentPayment.status === "cancelled"
      ) {
        return;
      }

      const orders = await Order.find({
        _id: { $in: currentPayment.orders },
        buyer: currentPayment.buyer,
        paymentStatus: "pending",
      }).session(session);

      await Order.updateMany(
        {
          _id: { $in: currentPayment.orders },
          buyer: currentPayment.buyer,
          paymentStatus: "pending",
        },
        {
          $set: {
            paymentStatus: "failed",
            orderStatus: "cancelled",
          },
        },
        { session }
      );

      const listingIds = orders.flatMap((order) =>
        order.items.map((item) => item.listing)
      );

      if (listingIds.length) {
        await Listing.updateMany(
          {
            _id: { $in: listingIds },
            reservedBy: currentPayment.buyer,
          },
          {
            $unset: {
              reservedBy: 1,
              reservedUntil: 1,
            },
          },
          { session }
        );
      }

      currentPayment.status = requestedStatus;
      currentPayment.gatewayResponse = gatewayTransaction;
      await currentPayment.save({ session });
    });

    const updatedPayment = await Payment.findById(payment._id);

    if (updatedPayment?.status === "success") {
      return "success";
    }

    return "failed";
  } finally {
    await session.endSession();
  }
};
