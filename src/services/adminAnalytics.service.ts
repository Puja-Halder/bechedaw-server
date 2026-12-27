
import { authDatabase } from "../config/authDatabase.js";
import {
  Listing,
  Order,
  Payment,
  Category,
  SellerApplication,
} from "../models/index.js";

const MONTHS_TO_REPORT = 12;

const getStartDate = (): Date => {
  const date = new Date();
  date.setUTCDate(1);
  date.setUTCHours(0, 0, 0, 0);
  date.setUTCMonth(date.getUTCMonth() - (MONTHS_TO_REPORT - 1));
  return date;
};

export const getAdminAnalytics = async () => {
  const startDate = getStartDate();

  const [
    userOverview,
    listingOverview,
    orderOverview,
    revenueOverview,
    monthlyRevenue,
    popularCategories,
    monthlyOrders,
    sellerApplicationOverview,
    monthlySellerApplications,
    sellerPerformance,
  ] = await Promise.all([
    authDatabase.collection("users").aggregate([
      {
        $group: {
          _id: "$role",
          count: { $sum: 1 },
        },
      },
    ]).toArray(),

    Listing.aggregate([
      {
        $group: {
          _id: "$status",
          count: { $sum: 1 },
        },
      },
    ]),

    Order.aggregate([
      {
        $group: {
          _id: "$orderStatus",
          count: { $sum: 1 },
          totalOrderValue: { $sum: "$totalAmount" },
        },
      },
    ]),

    Payment.aggregate([
      {
        $group: {
          _id: "$status",
          count: { $sum: 1 },
          amount: { $sum: "$amount" },
        },
      },
    ]),

    Payment.aggregate([
      {
        $match: {
          status: "success",
          verifiedAt: { $gte: startDate },
        },
      },
      {
        $group: {
          _id: {
            year: { $year: "$verifiedAt" },
            month: { $month: "$verifiedAt" },
          },
          revenue: { $sum: "$amount" },
          paymentCount: { $sum: 1 },
        },
      },
      {
        $sort: {
          "_id.year": 1,
          "_id.month": 1,
        },
      },
      {
        $project: {
          _id: 0,
          year: "$_id.year",
          month: "$_id.month",
          revenue: 1,
          paymentCount: 1,
        },
      },
    ]),

    Listing.aggregate([
      {
        $group: {
          _id: "$category",
          listingCount: { $sum: 1 },
          totalViews: { $sum: "$views" },
        },
      },
      {
        $lookup: {
          from: Category.collection.name,
          localField: "_id",
          foreignField: "_id",
          as: "category",
        },
      },
      {
        $unwind: {
          path: "$category",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $project: {
          _id: 0,
          categoryId: "$_id",
          categoryName: {
            $ifNull: ["$category.name", "Unknown"],
          },
          listingCount: 1,
          totalViews: 1,
        },
      },
      {
        $sort: {
          listingCount: -1,
        },
      },
      {
        $limit: 10,
      },
    ]),

    Order.aggregate([
      {
        $match: {
          createdAt: { $gte: startDate },
        },
      },
      {
        $group: {
          _id: {
            year: { $year: "$createdAt" },
            month: { $month: "$createdAt" },
          },
          orderCount: { $sum: 1 },
          deliveredCount: {
            $sum: {
              $cond: [
                { $eq: ["$orderStatus", "delivered"] },
                1,
                0,
              ],
            },
          },
          cancelledCount: {
            $sum: {
              $cond: [
                { $eq: ["$orderStatus", "cancelled"] },
                1,
                0,
              ],
            },
          },
        },
      },
      {
        $sort: {
          "_id.year": 1,
          "_id.month": 1,
        },
      },
      {
        $project: {
          _id: 0,
          year: "$_id.year",
          month: "$_id.month",
          orderCount: 1,
          deliveredCount: 1,
          cancelledCount: 1,
        },
      },
    ]),

    SellerApplication.aggregate([
      {
        $group: {
          _id: "$status",
          count: { $sum: 1 },
        },
      },
    ]),

    SellerApplication.aggregate([
      {
        $match: {
          createdAt: { $gte: startDate },
        },
      },
      {
        $group: {
          _id: {
            year: { $year: "$createdAt" },
            month: { $month: "$createdAt" },
          },
          applicationCount: { $sum: 1 },
          pendingCount: {
            $sum: {
              $cond: [{ $eq: ["$status", "pending"] }, 1, 0],
            },
          },
          approvedCount: {
            $sum: {
              $cond: [{ $eq: ["$status", "approved"] }, 1, 0],
            },
          },
          rejectedCount: {
            $sum: {
              $cond: [{ $eq: ["$status", "rejected"] }, 1, 0],
            },
          },
        },
      },
      {
        $sort: {
          "_id.year": 1,
          "_id.month": 1,
        },
      },
      {
        $project: {
          _id: 0,
          year: "$_id.year",
          month: "$_id.month",
          applicationCount: 1,
          pendingCount: 1,
          approvedCount: 1,
          rejectedCount: 1,
        },
      },
    ]),

    Order.aggregate([
      {
        $match: {
          paymentStatus: "paid",
          orderStatus: { $ne: "cancelled" },
        },
      },
      {
        $group: {
          _id: "$seller",
          orderCount: { $sum: 1 },
          revenue: { $sum: "$subtotal" },
        },
      },
      {
        $lookup: {
          from: "users",
          localField: "_id",
          foreignField: "_id",
          as: "seller",
        },
      },
      {
        $unwind: {
          path: "$seller",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $project: {
          _id: 0,
          sellerId: "$_id",
          sellerName: {
            $ifNull: ["$seller.name", "Unknown Seller"],
          },
          sellerEmail: "$seller.email",
          orderCount: 1,
          revenue: 1,
        },
      },
      {
        $sort: {
          revenue: -1,
        },
      },
      {
        $limit: 10,
      },
    ]),
  ]);

  const userCounts = {
    total: userOverview.reduce(
      (sum, item) => sum + item.count,
      0
    ),
    users: userOverview.find((item) => item._id === "user")?.count ?? 0,
    sellers: userOverview.find((item) => item._id === "seller")?.count ?? 0,
    admins: userOverview.find((item) => item._id === "admin")?.count ?? 0,
  };

  const listingCounts = {
    total: listingOverview.reduce(
      (sum, item) => sum + item.count,
      0
    ),
    byStatus: listingOverview,
  };

  const orderCounts = {
    total: orderOverview.reduce(
      (sum, item) => sum + item.count,
      0
    ),
    byStatus: orderOverview,
  };

  const revenueCounts = {
    totalRevenue:
      revenueOverview.find((item) => item._id === "success")?.amount ?? 0,
    successfulPayments:
      revenueOverview.find((item) => item._id === "success")?.count ?? 0,
    pendingPayments:
      revenueOverview.find((item) => item._id === "pending")?.count ?? 0,
    failedPayments:
      revenueOverview.find((item) => item._id === "failed")?.count ?? 0,
    cancelledPayments:
      revenueOverview.find((item) => item._id === "cancelled")?.count ?? 0,
    refundedPayments:
      revenueOverview.find((item) => item._id === "refunded")?.count ?? 0,
  };

  const sellerApplicationCounts = {
    total: sellerApplicationOverview.reduce(
      (sum, item) => sum + item.count,
      0
    ),
    pending:
      sellerApplicationOverview.find((item) => item._id === "pending")?.count ?? 0,
    approved:
      sellerApplicationOverview.find((item) => item._id === "approved")?.count ?? 0,
    rejected:
      sellerApplicationOverview.find((item) => item._id === "rejected")?.count ?? 0,
  };

  return {
    generatedAt: new Date(),
    reportingPeriod: {
      months: MONTHS_TO_REPORT,
      startDate,
    },
    users: userCounts,
    listings: listingCounts,
    orders: orderCounts,
    payments: revenueCounts,
    monthlyRevenue,
    popularCategories,
    monthlyOrders,
    sellerApplications: sellerApplicationCounts,
    monthlySellerApplications,
    sellerPerformance,
  };
};
