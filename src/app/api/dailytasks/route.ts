import { prisma } from '@/lib/prisma';
import { NextResponse } from 'next/server';

// Add BigInt serialization support
(BigInt.prototype as any).toJSON = function () {
  return this.toString();
};

export async function GET(request: Request) {
  try {
    // Extract query parameters
    const { searchParams } = new URL(request.url);
    const assignedToEmail = searchParams.get('email');

    if (!assignedToEmail) {
      return NextResponse.json(
        { success: false, error: 'Email parameter is required' },
        { status: 400 }
      );
    }

    // Execute all three queries in parallel
    const [newOpportunities, fullClosureCount] = await Promise.all([
      // Query 1: Opportunities with status "New"
      prisma.$queryRaw<{ count: bigint }[]>`
      SELECT COUNT(*)::integer as count
      FROM buyer_opportunity bo
      join buyer b ON bo.buyer = b.phone
      WHERE
        bo.assigned_to = ${assignedToEmail}
        AND (
            bo.status = 'New'
            or (
                bo.next_followup IS NOT NULL
                AND now() > bo.next_followup
                AND bo.status NOT IN ('Order placed', 'Full Closure Required', 'Payment Done on App', 'Lead dropped – give up', 'New')
            )
            or (
                bo.status = 'Call not connected / call back later'
                AND bo.updated_at < now() - interval '4 hour'
            )
        )

        AND (b.type_of_retailer IS NULL OR b.type_of_retailer NOT IN ('Singlepiece', 'Single Piece'))
        AND (
            bo.opportunity_touched IS NULL 
            OR bo.opportunity_touched = 'false' 
            OR (
                bo.opportunity_touched = 'true' 
                AND bo.status = 'Call not connected / call back later'
            )
        )

  `,

      // Query 4: Full Closure Required
      prisma.$queryRaw<{ count: bigint }[]>`
        SELECT COUNT(*)::integer as count
        FROM buyer_opportunity 
        WHERE assigned_to = ${assignedToEmail}
          AND status = 'Full Closure Required'
          AND (type_of_retailer IS NULL OR type_of_retailer NOT IN ('Singlepiece', 'Single Piece'))
      `,
    ]);

    const responseData = {
      today_opportunities: Number(newOpportunities[0]?.count || 0),
      full_Closure_opp: Number(fullClosureCount[0]?.count || 0),
    };

    return NextResponse.json(
      {
        success: true,
        data: responseData,
      },
      {
        status: 200,
        headers: {
          'Content-Type': 'application/json',
          'Cache-Control': 'no-cache, no-store, must-revalidate',
        },
      }
    );
  } catch (error) {
    console.error('API Error:', error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Database query failed',
      },
      {
        status: 500,
      }
    );
  }
}
