import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { CATEGORIES } from "@/lib/types";
import { handleApiError, ApiError, rateLimit, parseRequestBody } from "@/lib/api-middleware";
import { createExpenseSchema, paginationSchema } from "@/lib/validations";
import { validateInput } from "@/lib/validations";
import { logger } from "@/lib/logger";

const VALID_CATEGORIES = CATEGORIES.map((c) => c.name);

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ weddingId: string }> }
) {
  try {
    const { weddingId } = await params;
    const { searchParams } = new URL(request.url);
    const { page, limit } = validateInput(paginationSchema, {
      page: searchParams.get("page") || "1",
      limit: searchParams.get("limit") || "20",
    });

    const skip = (page - 1) * limit;
    const [expenses, total] = await Promise.all([
      db.expense.findMany({
        where: { weddingId },
        orderBy: { createdAt: "desc" },
        skip,
        take: limit,
      }),
      db.expense.count({ where: { weddingId } }),
    ]);

    return NextResponse.json({
      expenses,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ weddingId: string }> }
) {
  try {
    const limiter = rateLimit(20);
    const limitResponse = limiter(request);
    if (limitResponse) return limitResponse;

    const { weddingId } = await params;
    const body = await parseRequestBody(request);
    const data = validateInput(createExpenseSchema, body);

    // Validate wedding exists
    const wedding = await db.wedding.findUnique({
      where: { id: weddingId },
    });

    if (!wedding) {
      throw new ApiError("Wedding not found", 404, "NOT_FOUND");
    }

    const expense = await db.expense.create({
      data: {
        title: data.title,
        amount: data.amount,
        category: data.category,
        date: data.date,
        paidBy: data.paidBy,
        weddingId,
      },
    });

    logger.info("Expense created", { expenseId: expense.id, weddingId });
    return NextResponse.json(expense, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
