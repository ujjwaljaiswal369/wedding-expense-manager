import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { db } from "@/lib/db";
import { registerSchema } from "@/lib/validations";
import { handleApiError, rateLimit, parseRequestBody, validateBody } from "@/lib/api-middleware";
import { logger } from "@/lib/logger";

export async function POST(request: NextRequest) {
  try {
    // Rate limit: max 5 registrations per minute per IP
    const rateLimitResponse = rateLimit(5, 60000)(request);
    if (rateLimitResponse) return rateLimitResponse;

    const body = await parseRequestBody(request);
    const data = validateBody(registerSchema, body);

    // Check if email already exists
    const existingUser = await db.user.findUnique({
      where: { email: data.email },
    });

    if (existingUser) {
      return NextResponse.json(
        { error: "An account with this email already exists", code: "EMAIL_EXISTS" },
        { status: 409 }
      );
    }

    // Hash password with 10 salt rounds
    const passwordHash = await bcrypt.hash(data.password, 10);

    // Create user
    const user = await db.user.create({
      data: {
        name: data.name,
        email: data.email,
        passwordHash,
      },
    });

    logger.info("User registered", { userId: user.id, email: user.email });

    // Return user without passwordHash
    const { passwordHash: _, ...userWithoutPassword } = user;
    return NextResponse.json(
      { user: userWithoutPassword, message: "Registration successful" },
      { status: 201 }
    );
  } catch (error) {
    return handleApiError(error);
  }
}
