import mongoose from "mongoose";
import { randomUUID } from "crypto";
import Order from "../models/order.model.js";
import Listing from "../models/listing.model.js";
import User from "../models/user.model.js";
import AppError from "../utils/appError.js";

type CreateOrderData = {
  items: {
    listingId: string;
    quantity: number;
  }[];
  shippingAddress: {
    name: string;
    phone: string;
    division: string;
    district: string;
    area: string;
    address: string;
  };
};

type SellerOrderStatus = "processing" | "shipped";

const createOrder = async (data: CreateOrderData, buyerId: string) => {
  const session = await mongoose.startSession();

  let createdOrders: unknown[] = [];

  try {
    await session.withTransaction(async () => {
      const buyer = await User.findById(buyerId).session(session);

      if (!buyer) {
        throw new AppError("Buyer account not found.", 404);
      }

      if (buyer.isBlocked) {
        throw new AppError("Your account is blocked.", 403);
      }

      const listingIds = data.items.map((item) => item.listingId);

      const listings = await Listing.find({
        _id: { $in: listingIds },
      }).session(session);

      if (listings.length !== listingIds.length) {
        throw new AppError("One or more products could not be found.", 404);
      }

      const listingMap = new Map(
        listings.map((listing) => [listing._id.toString(), listing])
      );

      const now = new Date();
      const reservationExpiry = new Date(now.getTime() + 15 * 60 * 1000);

      const sellerGroups = new Map<
        string,
        {
          listing: (typeof listings)[number];
          quantity: number;
        }[]
      >();

      for (const item of data.items) {
        const listing = listingMap.get(item.listingId);

        if (!listing || listing.status !== "approved") {
          throw new AppError(
            "One or more products are no longer available.",
            400
          );
        }

        if (listing.seller.toString() === buyerId) {
          throw new AppError("You cannot purchase your own listing.", 400);
        }

        if (listing.reservedUntil && listing.reservedUntil > now) {
          throw new AppError(
            `"${listing.title}" is currently reserved by another buyer.`,
            409
          );
        }

        const sellerId = listing.seller.toString();
        const sellerItems = sellerGroups.get(sellerId) || [];

        sellerItems.push({
          listing,
          quantity: item.quantity,
        });

        sellerGroups.set(sellerId, sellerItems);
      }

      for (const item of data.items) {
        const reservedListing = await Listing.findOneAndUpdate(
          {
            _id: item.listingId,
            status: "approved",
            $or: [
              { reservedUntil: { $exists: false } },
              { reservedUntil: null },
              { reservedUntil: { $lte: now } },
            ],
          },
          {
            $set: {
              reservedBy: buyer._id,
              reservedUntil: reservationExpiry,
            },
          },
          {
            new: true,
            session,
          }
        );

        if (!reservedListing) {
          throw new AppError(
            "A product was just purchased or reserved by another buyer. Please refresh your cart.",
            409
          );
        }
      }

      const orders = [];

      for (const [sellerId, sellerItems] of sellerGroups) {
        const orderItems = sellerItems.map(({ listing, quantity }) => ({
          listing: listing._id,
          title: listing.title,
          image: listing.images[0],
          quantity,
          price: listing.price,
        }));

        const subtotal = orderItems.reduce(
          (total, item) => total + item.price * item.quantity,
          0
        );

        const orderNumber = `BD-${Date.now()}-${randomUUID()
          .slice(0, 8)
          .toUpperCase()}`;

        orders.push({
          orderNumber,
          buyer: buyer._id,
          seller: new mongoose.Types.ObjectId(sellerId),
          items: orderItems,
          subtotal,
          deliveryCharge: 0,
          totalAmount: subtotal,
          shippingAddress: data.shippingAddress,
          orderStatus: "pending" as const,
          paymentStatus: "pending" as const,
          paymentMethod: "sslcommerz",
        });
      }

      createdOrders = await Order.create(orders, { session });
    });

    return createdOrders;
  } finally {
    await session.endSession();
  }
};

const getBuyerOrders = async (buyerId: string) => {
  return Order.find({ buyer: buyerId })
    .populate("seller", "name image")
    .populate("items.listing", "title slug images status")
    .sort({ createdAt: -1 })
    .lean();
};

const getBuyerOrderById = async (orderId: string, buyerId: string) => {
  if (!mongoose.Types.ObjectId.isValid(orderId)) {
    throw new AppError("Invalid order ID.", 400);
  }

  const order = await Order.findOne({
    _id: orderId,
    buyer: buyerId,
  })
    .populate("seller", "name image")
    .populate("items.listing", "title slug images status")
    .lean();

  if (!order) {
    throw new AppError("Order not found.", 404);
  }

  return order;
};

const getSellerOrders = async (sellerId: string) => {
  return Order.find({ seller: sellerId })
    .populate("buyer", "name image email")
    .populate("items.listing", "title slug images status")
    .sort({ createdAt: -1 })
    .lean();
};

const updateSellerOrderStatus = async (
  orderId: string,
  sellerId: string,
  status: SellerOrderStatus
) => {
  if (!mongoose.Types.ObjectId.isValid(orderId)) {
    throw new AppError("Invalid order ID.", 400);
  }

  if (!["processing", "shipped"].includes(status)) {
    throw new AppError("Invalid seller order status.", 400);
  }

  const order = await Order.findOne({
    _id: orderId,
    seller: sellerId,
  });

  if (!order) {
    throw new AppError("Order not found.", 404);
  }

  if (order.paymentStatus !== "paid") {
    throw new AppError(
      "This order cannot be processed before payment is completed.",
      400
    );
  }

  const allowedTransitions: Record<string, string> = {
    confirmed: "processing",
    processing: "shipped",
  };

  if (allowedTransitions[order.orderStatus] !== status) {
    throw new AppError(
      `Cannot change order status from ${order.orderStatus} to ${status}.`,
      400
    );
  }

  const updatedOrder = await Order.findOneAndUpdate(
    {
      _id: orderId,
      seller: sellerId,
      paymentStatus: "paid",
      orderStatus: order.orderStatus,
    },
    {
      $set: {
        orderStatus: status,
      },
    },
    {
      new: true,
      runValidators: true,
    }
  )
    .populate("buyer", "name image email")
    .populate("items.listing", "title slug images status");

  if (!updatedOrder) {
    throw new AppError(
      "The order was updated by another request. Please refresh and try again.",
      409
    );
  }

  return updatedOrder;
};

const confirmOrderDelivery = async (
  orderId: string,
  buyerId: string
) => {
  if (!mongoose.Types.ObjectId.isValid(orderId)) {
    throw new AppError("Invalid order ID.", 400);
  }

  const updatedOrder = await Order.findOneAndUpdate(
    {
      _id: orderId,
      buyer: buyerId,
      paymentStatus: "paid",
      orderStatus: "shipped",
    },
    {
      $set: {
        orderStatus: "delivered",
      },
    },
    {
      new: true,
      runValidators: true,
    }
  )
    .populate("seller", "name image")
    .populate("items.listing", "title slug images status");

  if (!updatedOrder) {
    throw new AppError(
      "Order not found, not yet shipped, or not eligible for delivery confirmation.",
      400
    );
  }

  return updatedOrder;
};

export {
  createOrder,
  getBuyerOrders,
  getBuyerOrderById,
  getSellerOrders,
  updateSellerOrderStatus,
  confirmOrderDelivery,
};