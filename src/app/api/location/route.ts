import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    // Define the type for our raw query result
    type LocationRawResult = {
      display_location: string;
    };

    // Get all locations without any filtering - let frontend handle search
    const locations = await prisma.$queryRaw<LocationRawResult[]>`
        SELECT
          CONCAT(city, ', ', state) AS display_location
        FROM
          pincodes
        ORDER BY 
          city
        `;

    return NextResponse.json(
      {
        success: true,
        data: locations.map((loc) => loc.display_location),
        count: locations.length,
      },
      { status: 200 }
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
