import { prisma } from '@/lib/prisma';
import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  try {
    // Extract query parameters
    const { searchParams } = new URL(request.url);
    const phoneNumber = searchParams.get('phone');
    // const assignedToEmail = searchParams.get('email');

    // Validate required parameters
    if (!phoneNumber) {
      return NextResponse.json(
        {
          success: false,
          error: 'Phone number parameter is required',
        },
        { status: 400 }
      );
    }

    // Handle URL encoding - the + sign gets converted to space, so we need to handle this
    let processedPhoneNumber = phoneNumber.trim();

    // Replace any leading space with + (URL encoding converts + to space)
    if (processedPhoneNumber.startsWith(' ')) {
      processedPhoneNumber = '+' + processedPhoneNumber.substring(1);
    }

    // If the phone number doesn't start with +, add it back
    if (!processedPhoneNumber.startsWith('+')) {
      processedPhoneNumber = '+' + processedPhoneNumber;
    }

    type OpportunityRawResult = {
      id: string;
      name: string;
      location: string;
      status: string;
      notes: string;
      task: string;
      priority: number;
      assigned_to: string;
      buyer: string;
      created_at: string;
      type_of_retailer: string;
      requirement: string;
      context_transfer_link: string;
      next_followup?: string;
    };

    // Execute query
    const opportunity = await prisma.$queryRaw<OpportunityRawResult[]>`
      SELECT id, name, location, buyer, status, notes, task, priority, assigned_to, created_at, requirement, type_of_retailer, context_transfer_link, next_followup
      FROM buyer_opportunity
      WHERE buyer = ${processedPhoneNumber}
      ORDER BY 
        created_at DESC
    `;

    const formatOpportunityData = (opp: OpportunityRawResult) => ({
      opportunity_id: opp.id,
      name: opp.name,
      location: opp.location,
      status: opp.status,
      notes: opp.notes,
      buyer: opp.buyer,
      task: opp.task,
      priority: opp.priority,
      assigned_to: opp.assigned_to,
      created_at: new Date(opp.created_at).toISOString(),
      type_of_retailer: opp.type_of_retailer,
      context_transfer_link: opp.context_transfer_link,
      next_followup: opp.next_followup
        ? new Date(opp.next_followup).toISOString()
        : null,
      requirement: opp.requirement,
    });

    // Handle no results
    if (!opportunity || opportunity.length === 0) {
      return NextResponse.json(
        {
          success: true,
          data: { opportunity_id: null },
          message: 'Opportunity not found',
        },
        { status: 404 }
      );
    }

    // Successful response
    return NextResponse.json(
      {
        success: true,
        data: opportunity.map(formatOpportunityData),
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
      { status: 500 }
    );
  }
}
