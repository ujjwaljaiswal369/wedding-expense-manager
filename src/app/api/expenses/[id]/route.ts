import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { CATEGORIES } from "@/lib/types";
import { handleApiError, ApiError, parseRequestBody } from "@/lib/api-middleware";
import { updateExpenseSchema } from "@/lib/validations";
import { validateInput } from "@/lib/validations";
import { logger } from "@/lib/logger";

const VALID_CATEGORIES = CATEGORIES.map((c) => c.name);

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const expense = await db.expense.findUnique({ where: { id } });

    if (!expense) {
      throw new ApiError("Expense not found", 404, "NOT_FOUND");
    }

    return NextResponse.json(expense);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await parseRequestBody(request);
    const data = validateInput(updateExpenseSchema, body);

    const existing = await db.expense.findUnique({ where: { id } });
    if (!existing) {
      throw new ApiError("Expense not found", 404, "NOT_FOUND");
    }

    // Build update data, converting amount to number if provided
    const updateData: Record<string, unknown> = {};
    if (data.title !== undefined) updateData.title = data.title;
    if (data.amount !== undefined) updateData.amount = data.amount;
    if (data.category !== undefined) updateData.category = data.category;
    if (data.date !== undefined) updateData.date = data.date;
    if (data.paidBy !== undefined) updateData.paidBy = data.paidBy;

    const expense = await db.expense.update({
      where: { id },
      data: updateData,
    });

    logger.info("Expense updated", { expenseId: id });
    return NextResponse.json(expense);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const existing = await db.expense.findUnique({ where: { id } });
    if (!existing) {
      throw new ApiError("Expense not found", 404, "NOT_FOUND");
    }

    await db.expense.delete({ where: { id } });

    logger.info("Expense deleted", { expenseId: id });
    return new NextResponse(null, { status: 204 });
  } catch (error) {
    return handleApiError(error);
  }
}
