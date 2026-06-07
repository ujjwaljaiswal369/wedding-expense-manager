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
  { params }: { params: Promise<{ weddingId: string }> }
) {
  try {
    const { weddingId } = await params;

    const expenses = await db.expense.findMany({
      where: { weddingId },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(expenses);
  } catch (error) {
    console.error("Error fetching expenses:", error);
    return NextResponse.json(
      { error: "Failed to fetch expenses" },
      { status: 500 }
    );
  }
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ weddingId: string }> }
) {
  try {
    const { weddingId } = await params;
    const body = await request.json();
    const { title, amount, category, date, paidBy } = body;

    // Validate required fields
    if (!title || amount === undefined || !category || !date || !paidBy) {
      return NextResponse.json(
        { error: "All fields are required: title, amount, category, date, paidBy" },
        { status: 400 }
      );
    }

    // Validate category
    if (!VALID_CATEGORIES.includes(category as ExpenseCategory)) {
      return NextResponse.json(
        { error: `Invalid category. Must be one of: ${VALID_CATEGORIES.join(", ")}` },
        { status: 400 }
      );
    }

    // Validate wedding exists
    const wedding = await db.wedding.findUnique({
      where: { id: weddingId },
    });

    if (!wedding) {
      return NextResponse.json(
        { error: "Wedding not found" },
        { status: 404 }
      );
    }

    const expense = await db.expense.create({
      data: {
        title,
        amount: parseFloat(String(amount)),
        category,
        date,
        paidBy,
        weddingId,
      },
    });

    return NextResponse.json(expense, { status: 201 });
  } catch (error) {
    console.error("Error creating expense:", error);
    return NextResponse.json(
      { error: "Failed to create expense" },
      { status: 500 }
    );
  }
}
