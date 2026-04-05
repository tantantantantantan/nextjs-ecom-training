import { z } from "zod";

export const addCartItemSchema = z.object({
  productId: z.string().min(1),
  qty: z.number().int().min(1),
});

export const updateCartItemSchema = z.object({
  productId: z.string().min(1),
  qty: z.number().int().min(0),
});

export type AddCartItem = z.infer<typeof addCartItemSchema>;
export type UpdateCartItem = z.infer<typeof updateCartItemSchema>;
