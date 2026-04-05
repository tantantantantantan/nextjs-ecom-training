import { NextRequest, NextResponse } from "next/server";
import { listProducts } from "@/services/product.service";
import { productQuerySchema } from "@/schemas/product.schema";
import { errorResponse } from "@/lib/errors";
import { AppError } from "@/lib/errors";

export async function GET(req: NextRequest) {
  try {
    const params = Object.fromEntries(req.nextUrl.searchParams);
    const parsed = productQuerySchema.safeParse(params);
    if (!parsed.success) {
      return NextResponse.json(
        errorResponse("VALIDATION_ERROR", "Invalid query parameters", parsed.error.format()),
        { status: 400 }
      );
    }
    const result = await listProducts(parsed.data);
    return NextResponse.json({
      data: result.items,
      meta: {
        page: result.page,
        pageSize: result.pageSize,
        total: result.total,
        totalPages: Math.ceil(result.total / result.pageSize),
      },
    });
  } catch (err) {
    if (err instanceof AppError) {
      return NextResponse.json(errorResponse(err.code, err.message, err.details), {
        status: err.statusCode,
      });
    }
    console.error(err);
    return NextResponse.json(errorResponse("INTERNAL_ERROR", "Internal server error"), {
      status: 500,
    });
  }
}
