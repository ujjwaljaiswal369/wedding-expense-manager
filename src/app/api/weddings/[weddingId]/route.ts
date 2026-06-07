import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { handleApiError, ApiError, parseRequestBody } from "@/lib/api-middleware";
import { updateWeddingSchema } from "@/lib/validations";
import { validateInput } from "@/lib/validations";
import { logger } from "@/lib/logger";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ weddingId: string }> }
) {
  try {
    const { weddingId } = await params;

    const wedding = await db.wedding.findUnique({
      where: { id: weddingId },
      include: { expenses: true },
    });

    if (!wedding) {
      throw new ApiError("Wedding not found", 404, "NOT_FOUND");
    }

    return NextResponse.json(wedding);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ weddingId: string }> }
) {
  try {
    const { weddingId } = await params;
    const body = await parseRequestBody(request);
    const data = validateInput(updateWeddingSchema, body);

    const existing = await db.wedding.findUnique({
      where: { id: weddingId },
    });

    if (!existing) {
      throw new ApiError("Wedding not found", 404, "NOT_FOUND");
    }

    const wedding = await db.wedding.update({
      where: { id: weddingId },
      data,
    });

    logger.info("Wedding updated", { weddingId });
    return NextResponse.json(wedding);
  } catch (error) {
    return handleApiError(error);
  }
}
