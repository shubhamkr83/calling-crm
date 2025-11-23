import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: Request) {
  try {
    const user = await prisma.users.findMany({
      select: {
        email: true,
        Name: true,
        userid: true,
        Role: true,
      },
    });

    // Transform data to include buyer information
    const formattedData = user.map((opp) => ({
      email: opp.email,
      name: opp.Name,
      userid: String(opp.userid),
      role: opp.Role,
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
