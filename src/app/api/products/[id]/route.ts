import { NextRequest, NextResponse } from "next/server";
import { getProductById } from "@/services/product.service";
import { errorResponse, AppError } from "@/lib/errors";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const product = await getProductById(id);
    return NextResponse.json({ data: product });
  } catch (err) {
    if (err instanceof AppError) {
      return NextResponse.json(errorResponse(err.code, err.message), {
        status: err.statusCode,
      });
    }
    console.error(err);
    return NextResponse.json(errorResponse("INTERNAL_ERROR", "Internal server error"), {
      status: 500,
    });
  }
}
