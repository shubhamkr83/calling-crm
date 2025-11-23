import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: Request) {
  try {
    // Extract query parameters
    const { searchParams } = new URL(request.url);
    const Email = searchParams.get('email');
    const role = searchParams.get('role');

    // Build where condition based on search parameters
    let whereCondition = {};

    if (Email) {
      whereCondition = {
        email: Email,
      };
    } else if (role) {
      // Handle multiple roles - support comma-separated values
      const roles = role.split(',').map((r) => r.trim());

      if (roles.length === 1) {
        // Single role search
        whereCondition = {
          Role: roles[0],
        };
      } else {
        // Multiple roles search using OR condition
        whereCondition = {
          Role: {
            in: roles,
          },
        };
      }
    }

    const user = await prisma.users.findMany({
      select: {
        email: true,
        Name: true,
        phone: true,
        Role: true,
      },
      where: whereCondition,
    });

    // Transform data to include buyer information and handle BigInt serialization
    const formattedData = user.map((opp) => ({
      email: opp.email,
      name: opp.Name,
      phone: typeof opp.phone === 'bigint' ? opp.phone.toString() : opp.phone,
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
