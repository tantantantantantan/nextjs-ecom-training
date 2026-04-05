import { prisma } from "@/db";
import { AppError } from "@/lib/errors";
import type { CreateProduct, UpdateProduct, ProductQuery } from "@/schemas/product.schema";

export async function listProducts(query: ProductQuery) {
  const { q, page, pageSize } = query;
  const where = {
    isActive: true,
    ...(q
      ? {
          OR: [
            { name: { contains: q, mode: "insensitive" as const } },
            { description: { contains: q, mode: "insensitive" as const } },
          ],
        }
      : {}),
  };

  const [items, total] = await Promise.all([
    prisma.product.findMany({
      where,
      skip: (page - 1) * pageSize,
      take: pageSize,
      orderBy: { createdAt: "desc" },
    }),
    prisma.product.count({ where }),
  ]);

  return { items, total, page, pageSize };
}

export async function getProductById(id: string) {
  const product = await prisma.product.findFirst({
    where: { id, isActive: true },
  });
  if (!product) {
    throw new AppError("NOT_FOUND", "Product not found", 404);
  }
  return product;
}

export async function createProduct(data: CreateProduct) {
  const existing = await prisma.product.findUnique({ where: { slug: data.slug } });
  if (existing) {
    throw new AppError("CONFLICT", "A product with this slug already exists", 409);
  }
  return prisma.product.create({ data });
}

export async function updateProduct(id: string, data: UpdateProduct) {
  const product = await prisma.product.findUnique({ where: { id } });
  if (!product) {
    throw new AppError("NOT_FOUND", "Product not found", 404);
  }
  if (data.slug && data.slug !== product.slug) {
    const existing = await prisma.product.findUnique({ where: { slug: data.slug } });
    if (existing) {
      throw new AppError("CONFLICT", "A product with this slug already exists", 409);
    }
  }
  return prisma.product.update({ where: { id }, data });
}

export async function deleteProduct(id: string) {
  const product = await prisma.product.findUnique({ where: { id } });
  if (!product) {
    throw new AppError("NOT_FOUND", "Product not found", 404);
  }
  return prisma.product.delete({ where: { id } });
}
