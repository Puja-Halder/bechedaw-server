import { z } from "zod";

export const createReviewSchema = z.object({
  orderId: z.string().min(1, "Order ID is required."),
  listingId: z.string().min(1, "Listing ID is required."),
  rating: z.number().int().min(1).max(5),
  comment: z
    .string()
    .trim()
    .min(5, "Review must contain at least 5 characters.")
    .max(1000, "Review cannot exceed 1000 characters."),
});

export const moderateReviewSchema = z.object({
  status: z.enum(["approved", "rejected"]),
});