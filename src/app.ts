import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import { toNodeHandler } from "better-auth/node";
import { env } from "./config/env.js";
import { auth } from "./config/auth.js";
import sellerApplicationRoutes from "./routes/sellerApplication.routes.js";
import adminSellerApplicationRoutes from "./routes/adminSellerApplication.routes.js";
import adminListingRoutes from "./routes/adminListing.routes.js";
import listingRoutes from "./routes/listing.routes.js";
import categoryRoutes from "./routes/category.routes.js";
import imageUploadRoutes from "./routes/imageUpload.routes.js";
import orderRoutes from "./routes/order.routes.js";
import notFound from "./middlewares/notFound.js";
import globalErrorHandler from "./middlewares/globalErrorHandler.js";

const app = express();

app.use(helmet());

app.use(
  cors({
    origin: env.CLIENT_URL,
    credentials: true,
  })
);

app.all("/api/auth/*splat", toNodeHandler(auth));

app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));

if (env.NODE_ENV === "development") {
  app.use(morgan("dev"));
}

app.get("/api/health", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "Bechedaw API is running",
    environment: env.NODE_ENV,
  });
});

app.use("/api/seller-applications", sellerApplicationRoutes);

app.use(
  "/api/admin/seller-applications",
  adminSellerApplicationRoutes
);

app.use("/api/admin/listings", adminListingRoutes);

app.use("/api/listings", listingRoutes);

app.use("/api/categories", categoryRoutes);

app.use("/api/uploads", imageUploadRoutes);

app.use("/api/orders", orderRoutes);

app.use(notFound);

app.use(globalErrorHandler);

export default app;