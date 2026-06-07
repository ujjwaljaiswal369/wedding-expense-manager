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

interface PendingChange {
  type: "create" | "update" | "delete";
  data: {
    id?: string;
    title?: string;
    amount?: number;
    category?: string;
    date?: string;
    paidBy?: string;
    weddingId?: string;
  };
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { weddingId, pendingChanges }: { weddingId: string; pendingChanges: PendingChange[] } = body;

    if (!weddingId) {
      return NextResponse.json(
        { error: "weddingId is required" },
        { status: 400 }
      );
    }

    // Verify wedding exists
    const wedding = await db.wedding.findUnique({
      where: { id: weddingId },
    });

    if (!wedding) {
      return NextResponse.json(
        { error: "Wedding not found" },
        { status: 404 }
      );
    }

    // Process each pending change
    for (const change of pendingChanges) {
      try {
        switch (change.type) {
          case "create": {
            const { title, amount, category, date, paidBy } = change.data;
            if (title && amount !== undefined && category && date && paidBy) {
              // Validate category
              if (!VALID_CATEGORIES.includes(category as ExpenseCategory)) {
                continue; // Skip invalid category
              }
              await db.expense.create({
                data: {
                  title,
                  amount: parseFloat(String(amount)),
                  category,
                  date,
                  paidBy,
                  weddingId,
                },
              });
            }
            break;
          }
          case "update": {
            const { id, ...updateFields } = change.data;
            if (id) {
              // Check expense exists and belongs to this wedding
              const existing = await db.expense.findUnique({
                where: { id },
              });
              if (existing && existing.weddingId === weddingId) {
                const updateData: {
                  title?: string;
                  amount?: number;
                  category?: string;
                  date?: string;
                  paidBy?: string;
                } = {};

                if (updateFields.title !== undefined) updateData.title = updateFields.title;
                if (updateFields.amount !== undefined) updateData.amount = parseFloat(String(updateFields.amount));
                if (updateFields.category !== undefined) {
                  if (VALID_CATEGORIES.includes(updateFields.category as ExpenseCategory)) {
                    updateData.category = updateFields.category;
                  }
                }
                if (updateFields.date !== undefined) updateData.date = updateFields.date;
                if (updateFields.paidBy !== undefined) updateData.paidBy = updateFields.paidBy;

                await db.expense.update({
                  where: { id },
                  data: updateData,
                });
              }
            }
            break;
          }
          case "delete": {
            const { id } = change.data;
            if (id) {
              // Check expense exists and belongs to this wedding
              const existing = await db.expense.findUnique({
                where: { id },
              });
              if (existing && existing.weddingId === weddingId) {
                await db.expense.delete({
                  where: { id },
                });
              }
            }
            break;
          }
        }
      } catch (changeError) {
        // Log individual change error but continue processing others
        console.error("Error processing change:", change, changeError);
      }
    }

    // Return all current expenses for the wedding
    const expenses = await db.expense.findMany({
      where: { weddingId },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ expenses });
  } catch (error) {
    console.error("Error syncing data:", error);
    return NextResponse.json(
      { error: "Failed to sync data" },
      { status: 500 }
    );
  }
}
