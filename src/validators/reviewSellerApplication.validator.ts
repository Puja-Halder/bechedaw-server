
import { z } from "zod";

const reviewSellerApplicationValidator = z.object({
  body: z.object({
    status: z.enum(["approved", "rejected"]),
    adminNote: z.string().trim().max(500, "Admin note cannot exceed 500 characters").optional().default(""),
  }),
  params: z.object({
    applicationId: z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid application ID"),
  }),
  query: z.object({}),
});

export default reviewSellerApplicationValidator;
