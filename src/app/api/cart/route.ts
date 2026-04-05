import { NextResponse } from "next/server";
import { getOrCreateCart, computeSubtotal } from "@/services/cart.service";
import { getOrCreateSessionId } from "@/lib/session";
import { errorResponse, AppError } from "@/lib/errors";

export async function GET() {
  try {
    const sessionId = await getOrCreateSessionId();
    const cart = await getOrCreateCart(sessionId);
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
