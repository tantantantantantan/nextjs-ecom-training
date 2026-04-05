import { z } from "zod";

export const shippingAddressSchema = z.object({
  name: z.string().min(1),
  address: z.string().min(1),
  city: z.string().min(1),
  postalCode: z.string().min(1),
  country: z.string().min(1),
});

export const createOrderSchema = z.object({
  email: z.string().email(),
  shippingAddress: shippingAddressSchema,
});

export type CreateOrder = z.infer<typeof createOrderSchema>;
export type ShippingAddress = z.infer<typeof shippingAddressSchema>;
