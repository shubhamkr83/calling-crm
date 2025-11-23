import { prisma } from '@/lib/prisma';
import { NextResponse } from 'next/server';
import { v4 as uuidv4 } from 'uuid';

interface ActivityData {
  opportunity_id: string;
  activity_on: string;
  type: string;
  author: string;
  note?: string;
  date_time?: string;
}

export async function POST(request: Request) {
  try {
    const body: ActivityData = await request.json();

    // Validate required fields
    if (
      !body.opportunity_id ||
      !body.activity_on ||
      !body.type ||
      !body.author
    ) {
      return NextResponse.json(
        {
          success: false,
          error: 'Missing required fields',
        },
        { status: 400 }
      );
    }

    // Create the activity record
    const activity = await prisma.buyer_team_activity.create({
      data: {
        id: uuidv4(),
        opportunity: body.opportunity_id,
        activity_on: body.activity_on,
        type: body.type,
        date_time: body.date_time ? new Date(body.date_time) : new Date(),
        author: body.author,
        note: body.note || null,
      },
    });

    return NextResponse.json(
      {
        success: true,
        data: activity,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Activity API Error:', error);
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

export async function GET(request: Request) {
  try {
    // Extract query parameters
    const { searchParams } = new URL(request.url);
    const phone_number = searchParams.get('phone');

    if (!phone_number) {
      return NextResponse.json(
        { success: false, error: 'phoneNumber is required' },
        { status: 400 }
      );
    }

    // Handle URL encoding - the + sign gets converted to space, so we need to handle this
    let processedPhoneNumber = phone_number.trim();

    // Replace any leading space with + (URL encoding converts + to space)
    if (processedPhoneNumber.startsWith(' ')) {
      processedPhoneNumber = '+' + processedPhoneNumber.substring(1);
    }

    // If the phone number doesn't start with +, add it back
    if (!processedPhoneNumber.startsWith('+')) {
      processedPhoneNumber = '+' + processedPhoneNumber;
    }

    console.log('Original phone number from URL:', phone_number);
    console.log('Processed phone number for query:', processedPhoneNumber);

    // Query activity dates for the specific opportunity
    const activityDates = await prisma.$queryRaw<{ date_time: Date }[]>`
      SELECT date_time
      FROM buyer_team_activity
      WHERE activity_on = ${processedPhoneNumber}
      ORDER BY date_time DESC
    `;

    // Format the dates
    const formattedDates = activityDates.map((d) => d.date_time.toISOString());

    return NextResponse.json(
      {
        success: true,
        data: {
          phoneNumber: processedPhoneNumber,
          date_times: formattedDates,
        },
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
