import mongoose from "mongoose";
import Review from "../models/review.model.js";
import Order from "../models/order.model.js";
import Listing from "../models/listing.model.js";
import User from "../models/user.model.js";
import AppError from "../utils/appError.js";

type CreateReviewData = {
  orderId: string;
  listingId: string;
  rating: number;
  comment: string;
};

const getListingReviews = async (listingId: string) => {
  if (!mongoose.Types.ObjectId.isValid(listingId)) {
    throw new AppError("Invalid listing ID.", 400);
  }

  const reviews = await Review.find({
    listing: listingId,
    status: "approved",
  })
    .select("buyerName rating comment createdAt")
    .sort({ createdAt: -1 })
    .lean();

  const ratingSummary = await Review.aggregate([
    {
      $match: {
        listing: new mongoose.Types.ObjectId(listingId),
        status: "approved",
      },
    },
    {
      $group: {
        _id: null,
        averageRating: { $avg: "$rating" },
        totalReviews: { $sum: 1 },
      },
    },
  ]);

  return {
    reviews,
    averageRating: ratingSummary[0]?.averageRating || 0,
    totalReviews: ratingSummary[0]?.totalReviews || 0,
  };
};

const getReviewEligibility = async (
  listingId: string,
  buyerId: string
) => {
  if (!mongoose.Types.ObjectId.isValid(listingId)) {
    throw new AppError("Invalid listing ID.", 400);
  }

  const orders = await Order.find({
    buyer: buyerId,
    paymentStatus: "paid",
    orderStatus: "delivered",
    "items.listing": listingId,
  })
    .select("_id orderNumber createdAt items")
    .sort({ createdAt: -1 })
    .lean();

  if (orders.length === 0) {
    return {
      eligible: false,
      orders: [],
    };
  }

  const existingReviews = await Review.find({
    buyer: buyerId,
    listing: listingId,
    order: { $in: orders.map((order) => order._id) },
  })
    .select("order status")
    .lean();

  const reviewedOrderIds = new Set(
    existingReviews.map((review) => review.order.toString())
  );

  const eligibleOrders = orders.filter(
    (order) => !reviewedOrderIds.has(order._id.toString())
  );

  return {
    eligible: eligibleOrders.length > 0,
    orders: eligibleOrders.map((order) => ({
      _id: order._id,
      orderNumber: order.orderNumber,
      createdAt: order.createdAt,
    })),
  };
};

const createReview = async (
  data: CreateReviewData,
  buyerId: string
) => {
  if (
    !mongoose.Types.ObjectId.isValid(data.orderId) ||
    !mongoose.Types.ObjectId.isValid(data.listingId)
  ) {
    throw new AppError("Invalid order or listing ID.", 400);
  }

  const buyer = await User.findById(buyerId);

  if (!buyer) {
    throw new AppError("Buyer account not found.", 404);
  }

  if (buyer.isBlocked) {
    throw new AppError("Your account is blocked.", 403);
  }

  const order = await Order.findOne({
    _id: data.orderId,
    buyer: buyerId,
    paymentStatus: "paid",
    orderStatus: "delivered",
    "items.listing": data.listingId,
  });

  if (!order) {
    throw new AppError(
      "You can only review products from paid and delivered orders.",
      403
    );
  }

  const existingReview = await Review.findOne({
    buyer: buyerId,
    order: data.orderId,
    listing: data.listingId,
  });

  if (existingReview) {
    throw new AppError(
      "You have already submitted a review for this product in this order.",
      409
    );
  }

  const listing = await Listing.findById(data.listingId);

  if (!listing) {
    throw new AppError("Product not found.", 404);
  }

  const review = await Review.create({
    buyer: buyer._id,
    buyerName: buyer.name || "Bechedaw Buyer",
    seller: order.seller,
    order: order._id,
    listing: listing._id,
    rating: data.rating,
    comment: data.comment,
    status: "pending",
  });

  return review;
};

const getAdminReviews = async (status?: string) => {
  const filter: Record<string, unknown> = {};

  if (status && ["pending", "approved", "rejected"].includes(status)) {
    filter.status = status;
  }

  const reviews = await Review.find(filter)
    .sort({ createdAt: -1 })
    .lean();

  const formattedReviews = await Promise.all(
    reviews.map(async (review) => {
      const [listing, order] = await Promise.all([
        Listing.findById(review.listing)
          .select("title images")
          .lean(),
        Order.findById(review.order)
          .select("orderNumber")
          .lean(),
      ]);

      return {
        ...review,
        listingTitle: listing?.title || "Deleted product",
        listingImage: listing?.images?.[0] || "",
        orderNumber: order?.orderNumber || "Unavailable",
      };
    })
  );

  return formattedReviews;
};

const moderateReview = async (
  reviewId: string,
  status: "approved" | "rejected"
) => {
  if (!mongoose.Types.ObjectId.isValid(reviewId)) {
    throw new AppError("Invalid review ID.", 400);
  }

  const review = await Review.findByIdAndUpdate(
    reviewId,
    { status },
    { new: true, runValidators: true }
  );

  if (!review) {
    throw new AppError("Review not found.", 404);
  }

  return review;
};

export {
  getListingReviews,
  getReviewEligibility,
  createReview,
  getAdminReviews,
  moderateReview,
};