import { prisma } from '@/lib/prisma';
import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  try {
    // Extract query parameters
    const { searchParams } = new URL(request.url);
    const phoneNumber = searchParams.get('phone');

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

    // Handle URL encoding properly
    let processedPhoneNumber = phoneNumber.trim();

    // Handle form encoding where + becomes space
    if (processedPhoneNumber.startsWith(' ')) {
      processedPhoneNumber = '+' + processedPhoneNumber.substring(1);
    }

    // Ensure phone number starts with +
    if (!processedPhoneNumber.startsWith('+')) {
      processedPhoneNumber = '+' + processedPhoneNumber;
    }

    // Query the buyer table to find user_id by phone number
    const buyer = await prisma.buyer.findUnique({
      where: {
        phone: processedPhoneNumber,
      },
      select: {
        user_id: true,
        phone: true,
        name: true,
      },
    });

    // Handle no results
    if (!buyer) {
      return NextResponse.json(
        {
          success: false,
          data: null,
          message: 'Buyer not found with the provided phone number',
        },
        { status: 404 }
      );
    }

    // Successful response
    return NextResponse.json(
      {
        success: true,
        data: {
          user_id: buyer.user_id,
          phone: buyer.phone,
          name: buyer.name,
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
      { status: 500 }
    );
  }
}
