import { NextRequest, NextResponse } from "next/server";
import { findMany } from "@/util/dbHelpers";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("userId");

    const where = userId ? [{ field: "user_id", value: userId }] : [];

    const users = await findMany("buyer", {
      fields: ["id", "name", "phone", "location"],
      where,
      orderBy: [{ field: "created_at", direction: "DESC" }],
      pagination: { limit: 50 },
    });

    return NextResponse.json({ users }, { status: 200 });
  } catch (error) {
    console.error("Error:", error);
    return NextResponse.json(
      { error: "Failed to fetch users" },
      { status: 500 }
    );
  }
}
