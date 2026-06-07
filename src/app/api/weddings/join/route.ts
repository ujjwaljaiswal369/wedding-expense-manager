import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { code } = body;

    if (!code) {
      return NextResponse.json(
        { error: "Wedding code is required" },
        { status: 400 }
      );
    }

    // Case-insensitive search by converting to uppercase
    const wedding = await db.wedding.findFirst({
      where: {
        code: {
          equals: code.toUpperCase(),
        },
      },
    });

    if (!wedding) {
      return NextResponse.json(
        { error: "Wedding not found with this code" },
        { status: 404 }
      );
    }

    return NextResponse.json(wedding);
  } catch (error) {
    console.error("Error joining wedding:", error);
    return NextResponse.json(
      { error: "Failed to join wedding" },
      { status: 500 }
    );
  }
}
