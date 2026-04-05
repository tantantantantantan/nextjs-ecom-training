import { describe, it, expect, vi, beforeEach } from "vitest";
import { NextRequest } from "next/server";

vi.mock("@/db", () => ({
  prisma: {
    product: {
      findMany: vi.fn(),
      count: vi.fn(),
      findFirst: vi.fn(),
    },
  },
}));

import { prisma } from "@/db";
import { GET as listProducts } from "@/app/api/products/route";
import { GET as getProduct } from "@/app/api/products/[id]/route";

const mockPrisma = prisma as unknown as {
  product: {
    findMany: ReturnType<typeof vi.fn>;
    count: ReturnType<typeof vi.fn>;
    findFirst: ReturnType<typeof vi.fn>;
  };
};

describe("GET /api/products", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns 200 with product list", async () => {
    const products = [
      { id: "1", name: "Test Product", slug: "test", price: 1000, stock: 10, isActive: true },
    ];
    mockPrisma.product.findMany.mockResolvedValue(products);
    mockPrisma.product.count.mockResolvedValue(1);

    const req = new NextRequest("http://localhost:3000/api/products");
    const res = await listProducts(req);
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.data).toHaveLength(1);
    expect(json.meta.total).toBe(1);
  });

  it("returns 400 for invalid page parameter", async () => {
    const req = new NextRequest("http://localhost:3000/api/products?page=invalid");
    const res = await listProducts(req);
    expect(res.status).toBe(400);
    const json = await res.json();
    expect(json.error.code).toBe("VALIDATION_ERROR");
  });

  it("filters products by query string", async () => {
    mockPrisma.product.findMany.mockResolvedValue([]);
    mockPrisma.product.count.mockResolvedValue(0);
    const req = new NextRequest("http://localhost:3000/api/products?q=headphone");
    const res = await listProducts(req);
    expect(res.status).toBe(200);
    expect(mockPrisma.product.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({ OR: expect.any(Array) }),
      })
    );
  });
});

describe("GET /api/products/[id]", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns 200 when product exists", async () => {
    const product = { id: "1", name: "Test", slug: "test", price: 1000, stock: 10, isActive: true };
    mockPrisma.product.findFirst.mockResolvedValue(product);
    const req = new NextRequest("http://localhost:3000/api/products/1");
    const res = await getProduct(req, { params: Promise.resolve({ id: "1" }) });
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.data.id).toBe("1");
  });

  it("returns 404 when product not found", async () => {
    mockPrisma.product.findFirst.mockResolvedValue(null);
    const req = new NextRequest("http://localhost:3000/api/products/nonexistent");
    const res = await getProduct(req, { params: Promise.resolve({ id: "nonexistent" }) });
    expect(res.status).toBe(404);
    const json = await res.json();
    expect(json.error.code).toBe("NOT_FOUND");
  });
});
