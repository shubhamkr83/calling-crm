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

    type BuyerRawResult = {
      user_id: string;
      name: string;
      phone: string;
      key_account_manager: string;
      kam_fixed: boolean;
    };

    // Execute query
    const buyer = await prisma.$queryRaw<BuyerRawResult[]>`
      SELECT user_id, name, phone, key_account_manager, kam_fixed
      FROM buyer
      WHERE phone = ${processedPhoneNumber}
      ORDER BY 
        created_at DESC
    `;

    const formatBuyerData = (opp: BuyerRawResult) => ({
      user_id: opp.user_id,
      name: opp.name,
      phone: opp.phone,
      kam_fixed: opp.kam_fixed,
      key_account_manager: opp.key_account_manager,
    });

    // Handle no results
    if (!buyer || buyer.length === 0) {
      return NextResponse.json(
        {
          success: true,
          data: { buyer: null },
          message: 'buyer not found',
        },
        { status: 404 }
      );
    }

    // Successful response
    return NextResponse.json(
      {
        success: true,
        data: buyer.map(formatBuyerData),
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
