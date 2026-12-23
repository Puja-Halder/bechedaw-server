import mongoose, { Document, Schema } from "mongoose";

export type ListingCondition = "new" | "like-new" | "good" | "fair";

export type ListingStatus =
  | "pending"
  | "approved"
  | "rejected"
  | "sold"
  | "inactive";

export interface IListing extends Document {
  title: string;
  slug: string;
  description: string;
  price: number;
  originalPrice?: number;
  category: mongoose.Types.ObjectId;
  seller: mongoose.Types.ObjectId;
  images: string[];
  condition: ListingCondition;
  location: {
    division: string;
    district: string;
    area: string;
  };
  status: ListingStatus;
  rejectionReason?: string;
  reservedBy?: mongoose.Types.ObjectId;
  reservedUntil?: Date;
  views: number;
  isFeatured: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const listingSchema = new Schema<IListing>(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 150,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
      trim: true,
    },
    price: {
      type: Number,
      required: true,
      min: 0,
    },
    originalPrice: {
      type: Number,
      min: 0,
    },
    category: {
      type: Schema.Types.ObjectId,
      ref: "Category",
      required: true,
    },
    seller: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    images: {
      type: [String],
      required: true,
      validate: {
        validator: (images: string[]) => images.length > 0,
        message: "At least one product image is required",
      },
    },
    condition: {
      type: String,
      enum: ["new", "like-new", "good", "fair"],
      required: true,
    },
    location: {
      division: {
        type: String,
        required: true,
        trim: true,
      },
      district: {
        type: String,
        required: true,
        trim: true,
      },
      area: {
        type: String,
        required: true,
        trim: true,
      },
    },
    status: {
      type: String,
      enum: ["pending", "approved", "rejected", "sold", "inactive"],
      default: "pending",
    },
    rejectionReason: {
      type: String,
      default: "",
    },
    reservedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
    },
    reservedUntil: {
      type: Date,
    },
    views: {
      type: Number,
      default: 0,
      min: 0,
    },
    isFeatured: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

listingSchema.index({ title: "text", description: "text" });
listingSchema.index({ category: 1, status: 1 });
listingSchema.index({ price: 1 });
listingSchema.index({ createdAt: -1 });
listingSchema.index({ seller: 1, status: 1 });
listingSchema.index({ status: 1, reservedUntil: 1 });

const Listing = mongoose.model<IListing>("Listing", listingSchema);

export default Listing;