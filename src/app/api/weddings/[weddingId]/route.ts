import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ weddingId: string }> }
) {
  try {
    const { weddingId } = await params;

    const wedding = await db.wedding.findUnique({
      where: { id: weddingId },
      include: { expenses: true },
    });

    if (!wedding) {
      return NextResponse.json(
        { error: "Wedding not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(wedding);
  } catch (error) {
    console.error("Error fetching wedding:", error);
    return NextResponse.json(
      { error: "Failed to fetch wedding" },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ weddingId: string }> }
) {
  try {
    const { weddingId } = await params;
    const body = await request.json();
    const { name, budget } = body;

    // Check if wedding exists
    const existing = await db.wedding.findUnique({
      where: { id: weddingId },
    });

    if (!existing) {
      return NextResponse.json(
        { error: "Wedding not found" },
        { status: 404 }
      );
    }

    const updateData: { name?: string; budget?: number } = {};
    if (name !== undefined) updateData.name = name;
    if (budget !== undefined) updateData.budget = budget;

    const wedding = await db.wedding.update({
      where: { id: weddingId },
      data: updateData,
    });

    return NextResponse.json(wedding);
  } catch (error) {
    console.error("Error updating wedding:", error);
    return NextResponse.json(
      { error: "Failed to update wedding" },
      { status: 500 }
    );
  }
}
