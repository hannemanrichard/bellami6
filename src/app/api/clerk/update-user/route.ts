import logger from "@/shared/utils/logger";
import { clerkClient } from "@clerk/nextjs/server";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const { userId, firstName, lastName } = await req.json();

    const clerk = await clerkClient();
    await clerk.users.updateUser(userId, {
      firstName,
      lastName,
    });

    return NextResponse.json(
      { message: "User updated successfully" },
      { status: 200 }
    );
  } catch (error) {
    logger.error(
      "Error updating user",
      error instanceof Error ? error : new Error(String(error))
    );
    return NextResponse.json(
      { error: "Failed to update user" },
      { status: 500 }
    );
  }
}
