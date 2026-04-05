import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("@/db", () => ({
  prisma: {
    cart: {
      findUnique: vi.fn(),
    },
    order: {
      create: vi.fn(),
    },
    product: {
      update: vi.fn(),
    },
    cartItem: {
      deleteMany: vi.fn(),
    },
    $transaction: vi.fn(),
  },
}));

import { prisma } from "@/db";
import { createOrderFromCart } from "@/services/order.service";
import { AppError } from "@/lib/errors";

const mockPrisma = prisma as unknown as {
  cart: { findUnique: ReturnType<typeof vi.fn> };
  $transaction: ReturnType<typeof vi.fn>;
};

describe("createOrderFromCart", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  const orderData = {
    email: "test@example.com",
    shippingAddress: {
      name: "Test User",
      address: "123 Main St",
      city: "Bangkok",
      postalCode: "10100",
      country: "Thailand",
    },
  };

  it("throws BAD_REQUEST when cart is empty", async () => {
    mockPrisma.cart.findUnique.mockResolvedValue({ id: "cart-1", items: [] });
    await expect(createOrderFromCart("session-1", orderData)).rejects.toThrow(
      expect.objectContaining({ code: "BAD_REQUEST", message: "Cart is empty" })
    );
  });

  it("throws BAD_REQUEST when cart does not exist", async () => {
    mockPrisma.cart.findUnique.mockResolvedValue(null);
    await expect(createOrderFromCart("session-1", orderData)).rejects.toThrow(
      expect.objectContaining({ code: "BAD_REQUEST" })
    );
  });

  it("throws CONFLICT when stock is insufficient", async () => {
    mockPrisma.cart.findUnique.mockResolvedValue({
      id: "cart-1",
      items: [
        {
          qty: 10,
          productId: "prod-1",
          unitPriceSnapshot: 1000,
          product: { id: "prod-1", name: "Widget", stock: 5 },
        },
      ],
    });
    await expect(createOrderFromCart("session-1", orderData)).rejects.toThrow(
      expect.objectContaining({ code: "CONFLICT" })
    );
  });

  it("creates order with correct total and calls $transaction", async () => {
    const items = [
      {
        qty: 2,
        productId: "prod-1",
        unitPriceSnapshot: 1000,
        product: { id: "prod-1", name: "Widget", stock: 10 },
      },
      {
        qty: 1,
        productId: "prod-2",
        unitPriceSnapshot: 2500,
        product: { id: "prod-2", name: "Gadget", stock: 5 },
      },
    ];
    mockPrisma.cart.findUnique.mockResolvedValue({ id: "cart-1", items });
    const mockOrder = { id: "order-1", total: 4500, status: "PENDING", items: [] };
    mockPrisma.$transaction.mockImplementation(async (fn: (tx: unknown) => unknown) => {
      const tx = {
        order: { create: vi.fn().mockResolvedValue(mockOrder) },
        product: { update: vi.fn().mockResolvedValue({}) },
        cartItem: { deleteMany: vi.fn().mockResolvedValue({}) },
      };
      return fn(tx);
    });

    const result = await createOrderFromCart("session-1", orderData);
    expect(result.total).toBe(4500);
    expect(mockPrisma.$transaction).toHaveBeenCalled();
  });
});
