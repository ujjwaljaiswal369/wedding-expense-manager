import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { handleApiError, rateLimit, parseRequestBody } from "@/lib/api-middleware";
import { joinWeddingSchema } from "@/lib/validations";
import { validateInput } from "@/lib/validations";
import { logger } from "@/lib/logger";

export async function POST(request: NextRequest) {
  try {
    const limiter = rateLimit(10);
    const limitResponse = limiter(request);
    if (limitResponse) return limitResponse;

    const body = await parseRequestBody(request);
    const { code } = validateInput(joinWeddingSchema, body);

    const wedding = await db.wedding.findFirst({
      where: { code: code.toUpperCase() },
    });

    if (!wedding) {
      return NextResponse.json(
        { error: "Wedding not found with this code", code: "NOT_FOUND" },
        { status: 404 }
      );
    }

    logger.info("User joined wedding", { weddingId: wedding.id, code });
    return NextResponse.json(wedding);
  } catch (error) {
    return handleApiError(error);
  }
}
