import mongoose, { Document, Schema } from "mongoose";

export type PaymentStatus =
  | "pending"
  | "success"
  | "failed"
  | "cancelled"
  | "refunded";

export interface IPayment extends Document {
  orders: mongoose.Types.ObjectId[];
  buyer: mongoose.Types.ObjectId;
  transactionId: string;
  amount: number;
  currency: string;
  paymentMethod: string;
  status: PaymentStatus;
  gatewayResponse?: Record<string, unknown>;
  verifiedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const paymentSchema = new Schema<IPayment>(
  {
    orders: {
      type: [{ type: Schema.Types.ObjectId, ref: "Order" }],
      required: true,
      validate: {
        validator: (orders: mongoose.Types.ObjectId[]) =>
          orders.length > 0,
        message: "A payment must contain at least one order.",
      },
    },
    buyer: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    transactionId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    amount: {
      type: Number,
      required: true,
      min: 0,
    },
    currency: {
      type: String,
      default: "BDT",
      uppercase: true,
    },
    paymentMethod: {
      type: String,
      default: "sslcommerz",
    },
    status: {
      type: String,
      enum: ["pending", "success", "failed", "cancelled", "refunded"],
      default: "pending",
    },
    gatewayResponse: {
      type: Schema.Types.Mixed,
      default: {},
    },
    verifiedAt: Date,
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

paymentSchema.index({ buyer: 1, createdAt: -1 });
paymentSchema.index({ orders: 1 });

const Payment = mongoose.model<IPayment>("Payment", paymentSchema);

export default Payment;