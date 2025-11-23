import { prisma } from '@/lib/prisma';
import { NextResponse } from 'next/server';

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

    // Define the type for our raw query result
    type OpportunityRawResult = {
      id: string;
      buyer: string;
      status: string;
      task: string;
      created_by: string;
      created_at: Date;
      updated_at: Date;
      assigned_to: string;
      priority: number;
      user_id: string;
      name: string;
      location: string;
      notes: string;
      source: string;
      context_transfer_link: string;
      score: number;
      type_of_retailer: string;
      istransactingbuyer: string;
      next_followup?: Date;
      last_transaction_date?: Date;
      preferred_product: string[];
      isreassigned: string;
      category: string;
      opportunity_touched?: string | null;
      zone: string;
    };

    // Execute query with proper error handling
    const newOpportunities = await prisma.$queryRaw<OpportunityRawResult[]>`
      SELECT
        bo.id, 
        bo.buyer, 
        bo.status, 
        bo.task,
        bo.created_by,
        bo.created_at, 
        bo.updated_at, 
        bo.assigned_to, 
        bo.priority,
        b.user_id, 
        bo.name, 
        b.location, 
        bo.notes, 
        b.type_of_retailer, 
        b.istransactingbuyer, 
        b.last_transaction_date, 
        b.preferred_product,
        bo.source, 
        bo.next_followup, 
        bo.context_transfer_link, 
        bo.score,
        bo.isreassigned,
        bo.opportunity_touched,
        CASE bo.status 
            WHEN 'New' THEN 'New' 
            WHEN 'Call not connected / call back later' THEN 'Not Connected' 
            ELSE 'Overdue Followup' 
        END as category,
        b.zone
      FROM buyer_opportunity bo
      JOIN buyer b ON bo.buyer = b.phone
      WHERE
        bo.assigned_to = ${assignedToEmail}
        AND bo.status != 'Not Interested'
        AND (
            bo.status = 'New'
            OR (
                bo.next_followup IS NOT NULL
                AND NOW() > bo.next_followup
                AND bo.status NOT IN ('Order placed', 'Full Closure Required', 'Payment Done on App', 'Lead dropped – give up', 'New', 'Not Interested')
            )
            OR (
                bo.status = 'Call not connected / call back later'
                AND bo.updated_at < NOW() - INTERVAL '4 HOUR'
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
      ORDER BY
        bo.score DESC,
        bo.created_at DESC;
    `;

    // Helper function to format opportunity data
    const formatOpportunityData = (opp: OpportunityRawResult) => ({
      opportunity_id: opp.id,
      user_id: opp.user_id,
      phone_number: opp.buyer,
      name: opp.name,
      location: opp.location,
      notes: opp.notes,
      status: opp.status,
      task: opp.task,
      type_of_retailer: opp.type_of_retailer,
      assigned_to: opp.assigned_to,
      priority: opp.priority,
      created_by: opp.created_by,
      created_at: opp.created_at,
      updated_at: opp.updated_at,
      source: opp.source,
      context_transfer_link: opp.context_transfer_link,
      score: opp.score,
      next_followup: opp.next_followup ? opp.next_followup.toISOString() : null,
      preferred_product: opp.preferred_product || [], // Handle null/undefined arrays
      istransactingbuyer: opp.istransactingbuyer,
      last_transaction_date: opp.last_transaction_date
        ? opp.last_transaction_date.toISOString()
        : null,
      isreassigned: opp.isreassigned,
      category: opp.category, // Include category in response
      zone: opp.zone,
    });

    // Format the data
    const responseData = {
      new_opportunities: newOpportunities.map(formatOpportunityData),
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

    // More detailed error logging
    if (error instanceof Error) {
      console.error('Error message:', error.message);
      console.error('Error stack:', error.stack);
    }

    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Database query failed',
        details: process.env.NODE_ENV === 'development' ? error : undefined, // Only show details in dev
      },
      {
        status: 500,
      }
    );
  }
}
