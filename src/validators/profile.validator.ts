
import { z } from "zod";

const profileValidator = z.object({
  body: z
    .object({
      name: z
        .string()
        .trim()
        .min(2, "Name must be at least 2 characters.")
        .max(60, "Name cannot exceed 60 characters.")
        .optional(),
      phone: z
        .string()
        .trim()
        .max(20, "Phone number cannot exceed 20 characters.")
        .optional(),
    })
    .strict()
    .refine(
      (data) => data.name !== undefined || data.phone !== undefined,
      "Provide at least one profile field to update."
    ),
  params: z.object({}),
  query: z.object({}),
});

export default profileValidator;
