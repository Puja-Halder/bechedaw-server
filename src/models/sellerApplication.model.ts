import mongoose, { Document, Schema } from "mongoose";

export type ApplicationStatus = "pending" | "approved" | "rejected";

export interface ISellerApplication extends Document {
  user: mongoose.Types.ObjectId;
  shopName: string;
  shopDescription: string;
  phone: string;
  address: string;
  nationalId: string;
  status: ApplicationStatus;
  adminNote: string;
  reviewedBy?: mongoose.Types.ObjectId;
  reviewedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const sellerApplicationSchema = new Schema<ISellerApplication>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    shopName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },
    shopDescription: {
      type: String,
      required: true,
      trim: true,
      maxlength: 1000,
    },
    phone: {
      type: String,
      required: true,
      trim: true,
    },
    address: {
      type: String,
      required: true,
      trim: true,
    },
    nationalId: {
      type: String,
      required: true,
      trim: true,
      select: false,
    },
    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
    },
    adminNote: {
      type: String,
      default: "",
      trim: true,
    },
    reviewedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
    },
    reviewedAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

sellerApplicationSchema.index({ user: 1, createdAt: -1 });
sellerApplicationSchema.index({ status: 1, createdAt: -1 });

const SellerApplication = mongoose.model<ISellerApplication>(
  "SellerApplication",
  sellerApplicationSchema
);

export default SellerApplication;