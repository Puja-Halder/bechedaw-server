
import mongoose from "mongoose";
import { SellerApplication, User } from "../models/index.js";
import AppError from "../utils/appError.js";
import { ApplicationStatus } from "../models/sellerApplication.model.js";

interface ReviewApplicationData {
  applicationId: string;
  adminId: string;
  status: "approved" | "rejected";
  adminNote?: string;
}

const reviewSellerApplication = async (
  data: ReviewApplicationData
) => {
  const { applicationId, adminId, status, adminNote = "" } = data;

  if (!mongoose.isValidObjectId(applicationId)) {
    throw new AppError("Invalid application ID", 400);
  }

  if (!mongoose.isValidObjectId(adminId)) {
    throw new AppError("Invalid admin ID", 400);
  }

  const application = await SellerApplication.findById(applicationId);

  if (!application) {
    throw new AppError("Seller application not found", 404);
  }

  if (application.status !== "pending") {
    throw new AppError("This application has already been reviewed", 400);
  }

  const user = await User.findById(application.user);

  if (!user) {
    throw new AppError("Applicant user not found", 404);
  }

  const admin = await User.findById(adminId);

  if (!admin || admin.role !== "admin") {
    throw new AppError("Only administrators can review applications", 403);
  }

  application.status = status as ApplicationStatus;
  application.adminNote = adminNote.trim();
  application.reviewedBy = admin._id;
  application.reviewedAt = new Date();

  if (status === "approved") {
    user.role = "seller";
    user.sellerStatus = "approved";
  } else {
    user.role = "user";
    user.sellerStatus = "rejected";
  }

  await Promise.all([application.save(), user.save()]);

  return application;
};

export default reviewSellerApplication;
