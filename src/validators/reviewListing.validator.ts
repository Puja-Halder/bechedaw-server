import { z } from "zod";

const reviewListingValidator = z.object({
  body: z.object({
    status: z.enum(["approved", "rejected"]),
    rejectionReason: z
      .string()
      .trim()
      .max(500, "Rejection reason cannot exceed 500 characters")
      .optional()
      .default(""),
  }),
  params: z.object({
    listingId: z
      .string()
      .regex(/^[0-9a-fA-F]{24}$/, "Invalid listing ID"),
  }),
  query: z.object({}),
});

export default reviewListingValidator;