
import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import { toNodeHandler } from "better-auth/node";

import { auth } from "./config/auth.js";
import { env } from "./config/env.js";

import categoryRoutes from "./routes/category.routes.js";
import listingRoutes from "./routes/listing.routes.js";
import orderRoutes from "./routes/order.routes.js";
import paymentRoutes from "./routes/payment.routes.js";
import uploadRoutes from "./routes/upload.routes.js";
import sellerApplicationRoutes from "./routes/sellerApplication.routes.js";
import adminSellerApplicationRoutes from "./routes/adminSellerApplication.routes.js";
import adminListingRoutes from "./routes/adminListing.routes.js";
import adminUserRoutes from "./routes/adminUser.routes.js";
import adminAnalyticsRoutes from "./routes/adminAnalytics.routes.js";
import assistantRoutes from "./routes/assistant.routes.js";
import reviewRoutes from "./routes/review.routes.js";
import adminReviewRoutes from "./routes/adminReview.routes.js";
import profileRoutes from "./routes/profile.routes.js";

import globalErrorHandler from "./middlewares/globalErrorHandler.js";
import AppError from "./utils/appError.js";

const app = express();

app.use(cors({ origin: env.CLIENT_URL, credentials: true }));
app.use(helmet());
app.use(morgan("dev"));
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));

app.all("/api/auth/*splat", toNodeHandler(auth));

app.get("/api/health", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "Bechedaw API is running.",
  });
});

app.use("/api/categories", categoryRoutes);
app.use("/api/listings", listingRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/uploads", uploadRoutes);
app.use("/api/seller-applications", sellerApplicationRoutes);
app.use("/api/reviews", reviewRoutes);
app.use("/api/profile", profileRoutes);

app.use("/api/admin/seller-applications", adminSellerApplicationRoutes);
app.use("/api/admin/listings", adminListingRoutes);
app.use("/api/admin/users", adminUserRoutes);
app.use("/api/admin/reviews", adminReviewRoutes);
app.use("/api/admin/analytics", adminAnalyticsRoutes);

app.use("/api/assistant", assistantRoutes);

app.use((req, _res, next) => {
  next(new AppError(`Route not found: ${req.originalUrl}`, 404));
});

app.use(globalErrorHandler);

export default app;
