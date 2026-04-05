import { describe, it, expect, vi, beforeEach } from "vitest";
import { computeSubtotal } from "@/services/cart.service";

// Mock prisma
vi.mock("@/db", () => ({
  prisma: {
    cart: {
      findUnique: vi.fn(),
      create: vi.fn(),
    },
    cartItem: {
      upsert: vi.fn(),
      deleteMany: vi.fn(),
      updateMany: vi.fn(),
    },
    product: {
      findFirst: vi.fn(),
    },
  },
}));

import { prisma } from "@/db";
import { addToCart, updateCartItem } from "@/services/cart.service";
import { AppError } from "@/lib/errors";

describe("computeSubtotal", () => {
  it("returns 0 for empty items", () => {
    expect(computeSubtotal([])).toBe(0);
  });

  it("correctly computes subtotal", () => {
    const items = [
      { qty: 2, unitPriceSnapshot: 1000 },
      { qty: 1, unitPriceSnapshot: 500 },
    ];
    expect(computeSubtotal(items)).toBe(2500);
  });
});

describe("addToCart", () => {
  const mockPrisma = prisma as unknown as {
    product: { findFirst: ReturnType<typeof vi.fn> };
    cart: { findUnique: ReturnType<typeof vi.fn>; create: ReturnType<typeof vi.fn> };
    cartItem: { upsert: ReturnType<typeof vi.fn> };
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("throws BAD_REQUEST when qty < 1", async () => {
    await expect(addToCart("session-1", "product-1", 0)).rejects.toThrow(
      expect.objectContaining({ code: "BAD_REQUEST" })
    );
  });

  it("throws NOT_FOUND when product does not exist", async () => {
    mockPrisma.product.findFirst.mockResolvedValue(null);
    await expect(addToCart("session-1", "product-1", 1)).rejects.toThrow(
      expect.objectContaining({ code: "NOT_FOUND" })
    );
  });

  it("throws CONFLICT when qty exceeds stock", async () => {
    mockPrisma.product.findFirst.mockResolvedValue({ id: "p1", price: 1000, stock: 2 });
    mockPrisma.cart.findUnique.mockResolvedValue({
      id: "cart-1",
      items: [{ productId: "product-1", qty: 2, unitPriceSnapshot: 1000, product: { id: "product-1" } }],
    });
    await expect(addToCart("session-1", "product-1", 1)).rejects.toThrow(
      expect.objectContaining({ code: "CONFLICT" })
    );
  });
});

describe("updateCartItem", () => {
  const mockPrisma = prisma as unknown as {
    product: { findFirst: ReturnType<typeof vi.fn> };
    cart: { findUnique: ReturnType<typeof vi.fn> };
    cartItem: { deleteMany: ReturnType<typeof vi.fn>; updateMany: ReturnType<typeof vi.fn> };
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("throws NOT_FOUND when cart does not exist", async () => {
    mockPrisma.cart.findUnique.mockResolvedValue(null);
    await expect(updateCartItem("session-1", "product-1", 1)).rejects.toThrow(
      expect.objectContaining({ code: "NOT_FOUND" })
    );
  });

  it("calls deleteMany when qty is 0", async () => {
    mockPrisma.cart.findUnique.mockResolvedValue({ id: "cart-1", items: [], sessionId: "session-1" });
    // second call for getOrCreateCart
    (prisma.cart.findUnique as ReturnType<typeof vi.fn>)
      .mockResolvedValueOnce({ id: "cart-1", items: [], sessionId: "session-1" })
      .mockResolvedValueOnce({ id: "cart-1", items: [], sessionId: "session-1" });
    mockPrisma.cartItem.deleteMany.mockResolvedValue({ count: 1 });
    await updateCartItem("session-1", "product-1", 0);
    expect(mockPrisma.cartItem.deleteMany).toHaveBeenCalledWith({
      where: { cartId: "cart-1", productId: "product-1" },
    });
  });
});
