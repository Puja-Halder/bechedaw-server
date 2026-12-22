
import { z } from "zod";

const listingValidator = z.object({
  body: z.object({
    title: z
      .string()
      .trim()
      .min(3, "Product title must contain at least 3 characters")
      .max(150, "Product title cannot exceed 150 characters"),

    description: z
      .string()
      .trim()
      .min(20, "Description must contain at least 20 characters")
      .max(5000, "Description cannot exceed 5000 characters"),

    price: z
      .number()
      .positive("Price must be greater than zero"),

    originalPrice: z
      .number()
      .positive("Original price must be greater than zero")
      .optional(),

    category: z
      .string()
      .regex(/^[0-9a-fA-F]{24}$/, "Invalid category ID"),

    images: z
      .array(
        z.string().url("Each image must have a valid URL")
      )
      .min(1, "At least one product image is required")
      .max(8, "You can upload a maximum of 8 images"),

    condition: z.enum(["new", "like-new", "good", "fair"]),

    location: z.object({
      division: z
        .string()
        .trim()
        .min(2, "Division is required")
        .max(100),

      district: z
        .string()
        .trim()
        .min(2, "District is required")
        .max(100),

      area: z
        .string()
        .trim()
        .min(2, "Area is required")
        .max(150),
    }),
  }),

  params: z.object({}),
  query: z.object({}),
});

export default listingValidator;
