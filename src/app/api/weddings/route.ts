import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { generateWeddingCode } from "@/lib/types";
import { handleApiError, ApiError, rateLimit, parseRequestBody } from "@/lib/api-middleware";
import { createWeddingSchema } from "@/lib/validations";
import { validateInput } from "@/lib/validations";
import { logger } from "@/lib/logger";

export async function GET() {
  try {
    const weddings = await db.wedding.findMany({
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json(weddings);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const limiter = rateLimit(10);
    const limitResponse = limiter(request);
    if (limitResponse) return limitResponse;

    const body = await parseRequestBody(request);
    const { name, createdBy } = validateInput(createWeddingSchema, body);

    // Generate a unique code, retrying if there's a collision
    let code = generateWeddingCode();
    let existing = await db.wedding.findUnique({ where: { code } });
    while (existing) {
      code = generateWeddingCode();
      existing = await db.wedding.findUnique({ where: { code } });
    }

    const wedding = await db.wedding.create({
      data: {
        name,
        createdBy,
        code,
        budget: 0,
      },
    });

    logger.info("Wedding created", { weddingId: wedding.id, code: wedding.code });
    return NextResponse.json(wedding, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
