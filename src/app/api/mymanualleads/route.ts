import { prisma } from '@/lib/prisma';
import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  try {
    // Extract query parameters
    const { searchParams } = new URL(request.url);
    const assignedToEmail = searchParams.get('email');

    // Get all opportunities using Prisma client
    const opportunities = await prisma.buyer_opportunity.findMany({
      where: {
        created_by: assignedToEmail,
        source: 'Manual',
        NOT: {
          status: 'Lead dropped – give up',
        },
      },
      select: {
        id: true,
        buyer: true,
        status: true,
        created_by: true,
        created_at: true,
        updated_at: true,
        assigned_to: true,
        priority: true,
        source: true,
        notes: true,
      },
      orderBy: {
        created_at: 'desc',
      },
    });

    // Fetch user information for assigned_to users
    const assignedToEmails = opportunities
      .map((opp) => opp.assigned_to)
      .filter(
        (email): email is string => email !== null && email !== undefined
      );

    const usersInfo = await prisma.users.findMany({
      where: {
        email: {
          in: assignedToEmails,
        },
      },
      select: {
        email: true,
        Name: true,
        phone: true,
      },
    });

    // Create a lookup map for quick access to user data
    const userMap: Record<string, (typeof usersInfo)[0]> = {};
    usersInfo.forEach((user) => {
      if (user.email) {
        userMap[user.email] = user;
      }
    });

    // Transform data to include buyer information and assigned user info
    const formattedData = opportunities.map((opp) => {
      // Get user data for the assigned_to email if available
      const userData =
        opp.assigned_to && opp.assigned_to in userMap
          ? userMap[opp.assigned_to]
          : null;

      return {
        opportunity_id: opp.id,
        phone_number: opp.buyer,
        notes: opp.notes,
        status: opp.status,
        created_by: opp.created_by,
        assigned_to: opp.assigned_to,
        priority: opp.priority,
        created_at: opp.created_at,
        updated_at: opp.updated_at,
        source: opp.source,
        // We're not using buyer's name/phone here since they weren't in the schema
        // but rather the assigned user's information
        name: userData?.Name || null,
        phone: userData?.phone || null,
      };
    });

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
