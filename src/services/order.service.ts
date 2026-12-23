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

export {
  createOrder,
  getBuyerOrders,
  getBuyerOrderById,
};