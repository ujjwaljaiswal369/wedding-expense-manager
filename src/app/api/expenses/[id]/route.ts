import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { ExpenseCategory } from "@/lib/types";

const VALID_CATEGORIES: ExpenseCategory[] = [
  "Food",
  "Decoration",
  "Venue",
  "Transport",
  "Gift",
  "Other",
];

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const expense = await db.expense.findUnique({
      where: { id },
    });

    if (!expense) {
      return NextResponse.json(
        { error: "Expense not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(expense);
  } catch (error) {
    console.error("Error fetching expense:", error);
    return NextResponse.json(
      { error: "Failed to fetch expense" },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { title, amount, category, date, paidBy } = body;

    // Check if expense exists
    const existing = await db.expense.findUnique({
      where: { id },
    });

    if (!existing) {
      return NextResponse.json(
        { error: "Expense not found" },
        { status: 404 }
      );
    }

    // Validate category if provided
    if (category !== undefined && !VALID_CATEGORIES.includes(category as ExpenseCategory)) {
      return NextResponse.json(
        { error: `Invalid category. Must be one of: ${VALID_CATEGORIES.join(", ")}` },
        { status: 400 }
      );
    }

    const updateData: {
      title?: string;
      amount?: number;
      category?: string;
      date?: string;
      paidBy?: string;
    } = {};

    if (title !== undefined) updateData.title = title;
    if (amount !== undefined) updateData.amount = parseFloat(String(amount));
    if (category !== undefined) updateData.category = category;
    if (date !== undefined) updateData.date = date;
    if (paidBy !== undefined) updateData.paidBy = paidBy;

    const expense = await db.expense.update({
      where: { id },
      data: updateData,
    });

    return NextResponse.json(expense);
  } catch (error) {
    console.error("Error updating expense:", error);
    return NextResponse.json(
      { error: "Failed to update expense" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    // Check if expense exists
    const existing = await db.expense.findUnique({
      where: { id },
    });

    if (!existing) {
      return NextResponse.json(
        { error: "Expense not found" },
        { status: 404 }
      );
    }

    await db.expense.delete({
      where: { id },
    });

    return NextResponse.json({ message: "Expense deleted successfully" });
  } catch (error) {
    console.error("Error deleting expense:", error);
    return NextResponse.json(
      { error: "Failed to delete expense" },
      { status: 500 }
    );
  }
}
