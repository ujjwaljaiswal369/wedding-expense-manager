import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { generateWeddingCode } from "@/lib/types";

export async function GET() {
  try {
    const weddings = await db.wedding.findMany({
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json(weddings);
  } catch (error) {
    console.error("Error fetching weddings:", error);
    return NextResponse.json(
      { error: "Failed to fetch weddings" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, createdBy } = body;

    if (!name || !createdBy) {
      return NextResponse.json(
        { error: "Name and createdBy are required" },
        { status: 400 }
      );
    }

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

    return NextResponse.json(wedding, { status: 201 });
  } catch (error) {
    console.error("Error creating wedding:", error);
    return NextResponse.json(
      { error: "Failed to create wedding" },
      { status: 500 }
    );
  }
}
