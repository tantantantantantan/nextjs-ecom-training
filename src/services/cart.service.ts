import { prisma } from "@/db";
import { AppError } from "@/lib/errors";

export async function getOrCreateCart(sessionId: string, userId?: string) {
  let cart = await prisma.cart.findUnique({
    where: { sessionId },
    include: {
      items: {
        include: { product: true },
      },
    },
  });

  if (!cart) {
    cart = await prisma.cart.create({
      data: { sessionId, userId },
      include: {
        items: {
          include: { product: true },
        },
      },
    });
  }

  return cart;
}

export async function addToCart(
  sessionId: string,
  productId: string,
  qty: number,
  userId?: string
) {
  if (qty < 1) {
    throw new AppError("BAD_REQUEST", "Quantity must be at least 1", 400);
  }

  const product = await prisma.product.findFirst({
    where: { id: productId, isActive: true },
  });
  if (!product) {
    throw new AppError("NOT_FOUND", "Product not found", 404);
  }

  const cart = await getOrCreateCart(sessionId, userId);

  const existingItem = cart.items.find((item) => item.productId === productId);
  const currentQty = existingItem ? existingItem.qty : 0;
  const newQty = currentQty + qty;

  if (newQty > product.stock) {
    throw new AppError(
      "CONFLICT",
      `Insufficient stock. Available: ${product.stock}, requested: ${newQty}`,
      409
    );
  }

  await prisma.cartItem.upsert({
    where: { cartId_productId: { cartId: cart.id, productId } },
    update: { qty: newQty },
    create: {
      cartId: cart.id,
      productId,
      qty: newQty,
      unitPriceSnapshot: product.price,
    },
  });

  return getOrCreateCart(sessionId, userId);
}

export async function updateCartItem(
  sessionId: string,
  productId: string,
  qty: number,
  userId?: string
) {
  const cart = await prisma.cart.findUnique({
    where: { sessionId },
    include: { items: true },
  });

  if (!cart) {
    throw new AppError("NOT_FOUND", "Cart not found", 404);
  }

  if (qty === 0) {
    await prisma.cartItem.deleteMany({
      where: { cartId: cart.id, productId },
    });
  } else {
    const product = await prisma.product.findFirst({
      where: { id: productId, isActive: true },
    });
    if (!product) {
      throw new AppError("NOT_FOUND", "Product not found", 404);
    }
    if (qty > product.stock) {
      throw new AppError(
        "CONFLICT",
        `Insufficient stock. Available: ${product.stock}, requested: ${qty}`,
        409
      );
    }
    await prisma.cartItem.updateMany({
      where: { cartId: cart.id, productId },
      data: { qty },
    });
  }

  return getOrCreateCart(sessionId, userId);
}

export async function removeFromCart(
  sessionId: string,
  productId: string
) {
  const cart = await prisma.cart.findUnique({
    where: { sessionId },
  });

  if (!cart) {
    throw new AppError("NOT_FOUND", "Cart not found", 404);
  }

  await prisma.cartItem.deleteMany({
    where: { cartId: cart.id, productId },
  });

  return getOrCreateCart(sessionId);
}

export function computeSubtotal(
  items: Array<{ qty: number; unitPriceSnapshot: number }>
): number {
  return items.reduce((sum, item) => sum + item.qty * item.unitPriceSnapshot, 0);
}
