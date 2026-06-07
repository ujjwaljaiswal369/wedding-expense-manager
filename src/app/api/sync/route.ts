import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { CATEGORIES } from "@/lib/types";
import { handleApiError, ApiError, rateLimit, parseRequestBody } from "@/lib/api-middleware";
import { syncSchema } from "@/lib/validations";
import { validateInput } from "@/lib/validations";
import { logger } from "@/lib/logger";

const VALID_CATEGORIES = CATEGORIES.map((c) => c.name);

export async function POST(request: NextRequest) {
  try {
    const limiter = rateLimit(5);
    const limitResponse = limiter(request);
    if (limitResponse) return limitResponse;

    const body = await parseRequestBody(request);
    const { weddingId, pendingChanges } = validateInput(syncSchema, body);

    // Verify wedding exists
    const wedding = await db.wedding.findUnique({
      where: { id: weddingId },
    });

    if (!wedding) {
      throw new ApiError("Wedding not found", 404, "NOT_FOUND");
    }

    // Process each pending change
    for (const change of pendingChanges) {
      try {
        switch (change.type) {
          case "create": {
            const { title, amount, category, date, paidBy } = change.data;
            if (title && amount !== undefined && category && date && paidBy) {
              if (!VALID_CATEGORIES.includes(category)) continue;
              await db.expense.create({
                data: {
                  title,
                  amount: Number(amount),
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
              const existing = await db.expense.findUnique({ where: { id } });
              if (existing && existing.weddingId === weddingId) {
                const updateData: Record<string, unknown> = {};
                if (updateFields.title !== undefined) updateData.title = updateFields.title;
                if (updateFields.amount !== undefined) updateData.amount = Number(updateFields.amount);
                if (updateFields.category !== undefined && VALID_CATEGORIES.includes(updateFields.category)) {
                  updateData.category = updateFields.category;
                }
                if (updateFields.date !== undefined) updateData.date = updateFields.date;
                if (updateFields.paidBy !== undefined) updateData.paidBy = updateFields.paidBy;

                await db.expense.update({ where: { id }, data: updateData });
              }
            }
            break;
          }
          case "delete": {
            const { id } = change.data;
            if (typeof id === "string") {
              const existing = await db.expense.findUnique({ where: { id } });
              if (existing && existing.weddingId === weddingId) {
                await db.expense.delete({ where: { id } });
              }
            }
            break;
          }
        }
      } catch (changeError) {
        logger.error("Error processing sync change", { change, error: String(changeError) });
      }
    }

    // Return all current expenses for the wedding
    const expenses = await db.expense.findMany({
      where: { weddingId },
      orderBy: { createdAt: "desc" },
    });

    logger.info("Sync completed", { weddingId, changesProcessed: pendingChanges.length });
    return NextResponse.json({ expenses });
  } catch (error) {
    return handleApiError(error);
  }
}
