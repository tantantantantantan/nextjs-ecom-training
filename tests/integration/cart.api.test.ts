import { describe, it, expect, vi, beforeEach } from "vitest";
import { NextRequest } from "next/server";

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

vi.mock("@/lib/session", () => ({
  getOrCreateSessionId: vi.fn().mockResolvedValue("test-session-id"),
  getSessionId: vi.fn().mockResolvedValue("test-session-id"),
}));

vi.mock("next/headers", () => ({
  cookies: vi.fn().mockResolvedValue({
    get: vi.fn().mockReturnValue({ value: "test-session-id" }),
    set: vi.fn(),
  }),
}));

import { prisma } from "@/db";
import { POST as addToCartRoute, DELETE as deleteCartItem } from "@/app/api/cart/items/route";

const mockPrisma = prisma as unknown as {
  cart: {
    findUnique: ReturnType<typeof vi.fn>;
    create: ReturnType<typeof vi.fn>;
  };
  cartItem: {
    upsert: ReturnType<typeof vi.fn>;
    deleteMany: ReturnType<typeof vi.fn>;
  };
  product: {
    findFirst: ReturnType<typeof vi.fn>;
  };
};

describe("POST /api/cart/items", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns 400 for invalid body", async () => {
    const req = new NextRequest("http://localhost:3000/api/cart/items", {
      method: "POST",
      body: JSON.stringify({ productId: "" }),
      headers: { "Content-Type": "application/json" },
    });
    const res = await addToCartRoute(req);
    expect(res.status).toBe(400);
    const json = await res.json();
    expect(json.error.code).toBe("VALIDATION_ERROR");
  });

  it("returns 409 when stock is insufficient", async () => {
    mockPrisma.product.findFirst.mockResolvedValue({ id: "p1", price: 1000, stock: 1 });
    mockPrisma.cart.findUnique.mockResolvedValue({
      id: "cart-1",
      items: [{ productId: "p1", qty: 1, unitPriceSnapshot: 1000, product: { id: "p1" } }],
    });
    const req = new NextRequest("http://localhost:3000/api/cart/items", {
      method: "POST",
      body: JSON.stringify({ productId: "p1", qty: 1 }),
      headers: { "Content-Type": "application/json" },
    });
    const res = await addToCartRoute(req);
    expect(res.status).toBe(409);
    const json = await res.json();
    expect(json.error.code).toBe("CONFLICT");
  });
});

describe("DELETE /api/cart/items", () => {
  it("returns 400 when productId is missing", async () => {
    const req = new NextRequest("http://localhost:3000/api/cart/items", {
      method: "DELETE",
    });
    const res = await deleteCartItem(req);
    expect(res.status).toBe(400);
  });
});
