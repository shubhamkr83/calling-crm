import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: Request) {
  try {
    // Extract query parameters
    const { searchParams } = new URL(request.url);
    const assignedToEmail = searchParams.get('email');
    let phoneNumber = searchParams.get('phone_number');

    // Base where conditions
    const whereConditions: any = {
      assigned_to: assignedToEmail,
    };

    // Add phone number filter if provided
    if (phoneNumber) {
      // Clean the phone number - remove all non-digit characters
      phoneNumber = phoneNumber.replace(/\D/g, '');

      whereConditions.buyer = {
        contains: phoneNumber,
        mode: 'insensitive', // Case insensitive search
      };
    }

    // Use raw query to join with buyer table since Prisma doesn't automatically create relations
    // between the tables in the generated client
    const opportunities = await prisma.buyer_opportunity.findMany({
      where: whereConditions,
      select: {
        buyer: true,
        name: true,
        status: true,
        location: true,
        assigned_to: true,
        created_at: true,
        updated_at: true,
      },
      orderBy: {
        created_at: 'desc',
      },
    });

    // Get the buyer records with user_id for the found opportunities
    const phoneNumbers = opportunities
      .map((opp) => opp.buyer)
      .filter(
        (phone): phone is string => phone !== null && phone !== undefined
      );

    const buyers = await prisma.buyer.findMany({
      where: {
        phone: {
          in: phoneNumbers,
        },
      },
      select: {
        phone: true,
        user_id: true,
      },
    });

    // Create a lookup map for quick access
    const buyerMap = new Map();
    buyers.forEach((buyer) => {
      buyerMap.set(buyer.phone, buyer.user_id);
    });

    const formattedData = opportunities.map((opp) => ({
      phone_number: opp.buyer,
      name: opp.name,
      status: opp.status,
      location: opp.location,
      assigned_to: opp.assigned_to,
      created_at: opp.created_at,
      updated_at: opp.updated_at,
      user_id: buyerMap.get(opp.buyer) || null, // Add user_id from the buyer table
    }));

    return NextResponse.json(
      {
        success: true,
        data: formattedData,
      },
      {
        status: 200,
        headers: {
          'Content-Type': 'application/json',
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
