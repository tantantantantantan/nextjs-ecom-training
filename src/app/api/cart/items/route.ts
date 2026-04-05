import { NextRequest, NextResponse } from "next/server";
import { addToCart, updateCartItem, removeFromCart, computeSubtotal } from "@/services/cart.service";
import { getOrCreateSessionId } from "@/lib/session";
import { addCartItemSchema, updateCartItemSchema } from "@/schemas/cart.schema";
import { errorResponse, AppError } from "@/lib/errors";

export async function POST(req: NextRequest) {
  try {
    const sessionId = await getOrCreateSessionId();
    const body = await req.json();
    const parsed = addCartItemSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        errorResponse("VALIDATION_ERROR", "Invalid request body", parsed.error.format()),
        { status: 400 }
      );
    }
    const cart = await addToCart(sessionId, parsed.data.productId, parsed.data.qty);
    const subtotal = computeSubtotal(cart.items);
    return NextResponse.json({ data: { ...cart, subtotal } }, { status: 201 });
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

export async function PATCH(req: NextRequest) {
  try {
    const sessionId = await getOrCreateSessionId();
    const body = await req.json();
    const parsed = updateCartItemSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        errorResponse("VALIDATION_ERROR", "Invalid request body", parsed.error.format()),
        { status: 400 }
      );
    }
    const cart = await updateCartItem(sessionId, parsed.data.productId, parsed.data.qty);
    const subtotal = computeSubtotal(cart.items);
    return NextResponse.json({ data: { ...cart, subtotal } });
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

export async function DELETE(req: NextRequest) {
  try {
    const sessionId = await getOrCreateSessionId();
    const productId = req.nextUrl.searchParams.get("productId");
    if (!productId) {
      return NextResponse.json(
        errorResponse("VALIDATION_ERROR", "productId query parameter is required"),
        { status: 400 }
      );
    }
    const cart = await removeFromCart(sessionId, productId);
    const subtotal = computeSubtotal(cart.items);
    return NextResponse.json({ data: { ...cart, subtotal } });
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
