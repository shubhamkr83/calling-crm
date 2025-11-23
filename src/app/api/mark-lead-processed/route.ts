import { prisma } from '@/lib/prisma';
import { NextResponse } from 'next/server';

interface MarkLeadProcessedRequest {
  opportunity_id: string;
  user_email: string;
}

export async function POST(request: Request) {
  try {
    const body: MarkLeadProcessedRequest = await request.json();

    if (!body.opportunity_id || !body.user_email) {
      return NextResponse.json(
        {
          success: false,
          error: 'opportunity_id and user_email are required',
        },
        { status: 400 }
      );
    }

    // Mark the opportunity as recently processed
    await prisma.$executeRaw`
      UPDATE buyer_opportunity 
      SET 
        opportunity_touched = true,
        updated_at = NOW(),
        updated_by = ${body.user_email}
      WHERE 
        id = ${body.opportunity_id}
    `;

    return NextResponse.json(
      {
        success: true,
        message: 'Lead marked as processed successfully',
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Mark Lead Processed API Error:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to mark lead as processed',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}
