import { prisma } from '@/lib/prisma';
import { NextResponse } from 'next/server';

interface UpdateLeadStatusRequest {
  phone: string;
  status: string;
  excludeId?: string; // Optional: to exclude a specific lead ID from the update
}

export async function POST(request: Request) {
  try {
    const body: UpdateLeadStatusRequest = await request.json();

    // Validate required parameters
    if (!body.phone || !body.status) {
      return NextResponse.json(
        {
          success: false,
          error: 'Phone number and status are required',
        },
        { status: 400 }
      );
    }

    // Handle URL encoding - the + sign gets converted to space, so we need to handle this
    let processedPhoneNumber = body.phone.trim();

    // Replace any leading space with + (URL encoding converts + to space)
    if (processedPhoneNumber.startsWith(' ')) {
      processedPhoneNumber = '+' + processedPhoneNumber.substring(1);
    }

    // If the phone number doesn't start with +, add it back
    if (!processedPhoneNumber.startsWith('+')) {
      processedPhoneNumber = '+' + processedPhoneNumber;
    }

    // Build the where clause
    const whereClause: any = {
      buyer: processedPhoneNumber,
    };

    // If excludeId is provided, exclude that specific lead from the update
    if (body.excludeId) {
      whereClause.id = {
        not: body.excludeId,
      };
    }

    // Update all leads with the same phone number (except the excluded one if provided)
    const updatedLeads = await prisma.buyer_opportunity.updateMany({
      where: whereClause,
      data: {
        status: body.status,
        updated_at: new Date(),
      },
    });

    return NextResponse.json(
      {
        success: true,
        data: {
          updatedCount: updatedLeads.count,
          message: `Updated ${updatedLeads.count} leads to status: ${body.status}`,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Update Lead Status API Error:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Internal server error',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}
