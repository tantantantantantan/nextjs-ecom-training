import { NextRequest, NextResponse } from "next/server";
import { updateProduct, deleteProduct } from "@/services/product.service";
import { updateProductSchema } from "@/schemas/product.schema";
import { requireAdmin } from "@/lib/auth";
import { errorResponse, AppError } from "@/lib/errors";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin();
    const { id } = await params;
    const body = await req.json();
    const parsed = updateProductSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        errorResponse("VALIDATION_ERROR", "Invalid request body", parsed.error.format()),
        { status: 400 }
      );
    }
    const product = await updateProduct(id, parsed.data);
    return NextResponse.json({ data: product });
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

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin();
    const { id } = await params;
    await deleteProduct(id);
    return NextResponse.json({ data: null }, { status: 200 });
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
