
import mongoose from "mongoose";
import { User, SellerApplication } from "../models/index.js";
import AppError from "../utils/appError.js";

interface SellerApplicationData {
  shopName: string;
  shopDescription: string;
  phone: string;
  address: string;
  nationalId: string;
}

const createSellerApplication = async (
  userId: string,
  data: SellerApplicationData
) => {
  if (!mongoose.isValidObjectId(userId)) {
    throw new AppError("Invalid user ID", 400);
  }

  const user = await User.findById(userId);

  if (!user) {
    throw new AppError("User not found", 404);
  }

  if (user.isBlocked) {
    throw new AppError("Blocked users cannot apply to become sellers", 403);
  }

  if (user.role === "admin") {
    throw new AppError("Admin accounts cannot apply as sellers", 403);
  }

  if (user.sellerStatus === "approved") {
    throw new AppError("Your seller account is already approved", 400);
  }

  const existingApplication = await SellerApplication.findOne({
    user: user._id,
    status: "pending",
  });

  if (existingApplication) {
    throw new AppError("You already have a pending seller application", 409);
  }

  const application = await SellerApplication.create({
    user: user._id,
    shopName: data.shopName,
    shopDescription: data.shopDescription,
    phone: data.phone,
    address: data.address,
    nationalId: data.nationalId,
    status: "pending",
  });

  user.role = "seller";
  user.sellerStatus = "pending";

  await user.save();

  return application;
};

export default createSellerApplication;
