import { NextRequest, NextResponse } from "next/server";
import { createOrderFromCart } from "@/services/order.service";
import { getOrCreateSessionId } from "@/lib/session";
import { createOrderSchema } from "@/schemas/order.schema";
import { errorResponse, AppError } from "@/lib/errors";

export async function POST(req: NextRequest) {
  try {
    const sessionId = await getOrCreateSessionId();
    const body = await req.json();
    const parsed = createOrderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        errorResponse("VALIDATION_ERROR", "Invalid request body", parsed.error.format()),
        { status: 400 }
      );
    }
    const order = await createOrderFromCart(sessionId, parsed.data);
    return NextResponse.json({ data: { orderId: order.id, status: order.status } }, { status: 201 });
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
