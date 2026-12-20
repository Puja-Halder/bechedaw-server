
import { z } from "zod";

const sellerApplicationValidator = z.object({
  body: z.object({
    shopName: z
      .string()
      .trim()
      .min(2, "Shop name must contain at least 2 characters")
      .max(100, "Shop name cannot exceed 100 characters"),

    shopDescription: z
      .string()
      .trim()
      .min(20, "Shop description must contain at least 20 characters")
      .max(1000, "Shop description cannot exceed 1000 characters"),

    phone: z
      .string()
      .trim()
      .min(7, "Invalid phone number")
      .max(20, "Phone number cannot exceed 20 characters"),

    address: z
      .string()
      .trim()
      .min(5, "Address must contain at least 5 characters")
      .max(250, "Address cannot exceed 250 characters"),

    nationalId: z
      .string()
      .trim()
      .min(5, "Invalid National ID")
      .max(30, "National ID cannot exceed 30 characters"),
  }),

  params: z.object({}),
  query: z.object({}),
});

export default sellerApplicationValidator;
