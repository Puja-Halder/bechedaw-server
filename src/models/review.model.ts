import mongoose, { Document, Schema } from "mongoose";

export type ReviewStatus = "pending" | "approved" | "rejected";

export interface IReview extends Document {
  buyer: mongoose.Types.ObjectId;
  buyerName: string;
  seller: mongoose.Types.ObjectId;
  order: mongoose.Types.ObjectId;
  listing: mongoose.Types.ObjectId;
  rating: number;
  comment: string;
  status: ReviewStatus;
  createdAt: Date;
  updatedAt: Date;
}

const reviewSchema = new Schema<IReview>(
  {
    buyer: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    buyerName: {
      type: String,
      required: true,
      trim: true,
    },
    seller: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    order: {
      type: Schema.Types.ObjectId,
      ref: "Order",
      required: true,
    },
    listing: {
      type: Schema.Types.ObjectId,
      ref: "Listing",
      required: true,
    },
    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },
    comment: {
      type: String,
      required: true,
      trim: true,
      minlength: 5,
      maxlength: 1000,
    },
    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

reviewSchema.index(
  { buyer: 1, order: 1, listing: 1 },
  { unique: true }
);

reviewSchema.index({ listing: 1, status: 1, createdAt: -1 });
reviewSchema.index({ seller: 1, status: 1 });
reviewSchema.index({ createdAt: -1 });

const Review = mongoose.model<IReview>("Review", reviewSchema);

export default Review;