import { z } from "zod";

const orderValidator = z.object({
  body: z.object({
    items: z
      .array(
        z.object({
          listingId: z
            .string()
            .regex(/^[0-9a-fA-F]{24}$/, "Invalid listing ID"),

          quantity: z
            .number()
            .int("Quantity must be a whole number")
            .min(1, "Quantity must be at least 1")
            .max(1, "Only one unit of each listing can be ordered"),
        })
      )
      .min(1, "Your order must contain at least one product")
      .max(20, "You can order a maximum of 20 different products")
      .superRefine((items, ctx) => {
        const listingIds = items.map((item) => item.listingId);

        if (new Set(listingIds).size !== listingIds.length) {
          ctx.addIssue({
            code: "custom",
            message: "Duplicate products are not allowed",
          });
        }
      }),

    shippingAddress: z.object({
      name: z
        .string()
        .trim()
        .min(2, "Name must contain at least 2 characters")
        .max(100, "Name cannot exceed 100 characters"),

      phone: z
        .string()
        .trim()
        .min(7, "Invalid phone number")
        .max(20, "Phone number cannot exceed 20 characters"),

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

      address: z
        .string()
        .trim()
        .min(5, "Address must contain at least 5 characters")
        .max(250, "Address cannot exceed 250 characters"),
    }),
  }),

  params: z.object({}),
  query: z.object({}),
});

export default orderValidator;