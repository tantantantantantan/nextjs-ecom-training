import { prisma } from "@/db";
import { AppError } from "@/lib/errors";
import type { CreateOrder } from "@/schemas/order.schema";

export async function createOrderFromCart(
  sessionId: string,
  data: CreateOrder,
  userId?: string
) {
  const cart = await prisma.cart.findUnique({
    where: { sessionId },
    include: {
      items: {
        include: { product: true },
      },
    },
  });

  if (!cart || cart.items.length === 0) {
    throw new AppError("BAD_REQUEST", "Cart is empty", 400);
  }

  // Validate stock
  for (const item of cart.items) {
    if (item.qty > item.product.stock) {
      throw new AppError(
        "CONFLICT",
        `Insufficient stock for "${item.product.name}". Available: ${item.product.stock}`,
        409
      );
    }
  }

  const total = cart.items.reduce(
    (sum, item) => sum + item.qty * item.unitPriceSnapshot,
    0
  );

  const order = await prisma.$transaction(async (tx) => {
    // Create order
    const newOrder = await tx.order.create({
      data: {
        userId: userId ?? null,
        email: data.email,
        total,
        shippingAddress: data.shippingAddress,
        items: {
          create: cart.items.map((item) => ({
            productId: item.productId,
            qty: item.qty,
            unitPriceSnapshot: item.unitPriceSnapshot,
          })),
        },
      },
      include: { items: true },
    });

    // Decrement stock
    for (const item of cart.items) {
      await tx.product.update({
        where: { id: item.productId },
        data: { stock: { decrement: item.qty } },
      });
    }

    // Clear cart items
    await tx.cartItem.deleteMany({ where: { cartId: cart.id } });

    return newOrder;
  });

  return order;
}
