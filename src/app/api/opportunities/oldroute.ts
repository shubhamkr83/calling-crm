import { NextResponse } from "next/server";
import { query } from "@/lib/db";

export async function GET(request: Request) {
  try {
    // Extract query parameters if needed (for future flexibility)
    const { searchParams } = new URL(request.url);
    const assignedToEmail = searchParams.get("email");
    const days = parseInt(searchParams.get("days") || "14");

    // Calculate date range
    const dateThreshold = new Date();
    dateThreshold.setDate(dateThreshold.getDate() - days);

    // Execute query
    const result = await query(
      `
  SELECT
    bo.buyer as phone_number,
    b.user_id,
    bo.name,
    bo.location,
    bo.requirement,
    bo.note,
    bo.status,
    bo.created_at,
    bo.updated_at
  FROM buyer_opportunity bo
  LEFT JOIN buyer b ON bo.buyer = b.phone
  WHERE
    bo.assigned_to = $1
    AND bo.created_at >= $2
  ORDER BY bo.created_at DESC
`,
      [assignedToEmail, dateThreshold]
    );

    // Return standardized response
    return NextResponse.json(
      {
        success: true,
        data: result.rows,
      },
      {
        status: 200,
        headers: {
          "Content-Type": "application/json",
        },
      }
    );
  } catch (error) {
    console.error("API Error:", error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Database query failed",
      },
      {
        status: 500,
      }
    );
  }
}
