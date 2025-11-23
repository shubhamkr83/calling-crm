import { prisma } from '@/lib/prisma';
import { NextResponse } from 'next/server';

export async function GET() {
  try {
    // Define the type for our raw query result
    type ProductPreferenceRawResult = {
      name: string;
      prod_id: string;
      image: string;
    };

    // First get all opportunities
    const productPreference = await prisma.$queryRaw<
      ProductPreferenceRawResult[]
    >`
      SELECT 
        name,
        prod_id,
        image
      FROM 
        product_category
    `;

    // Transform data to include buyer information
    const formattedData = productPreference.map((pp) => ({
      name: pp.name,
      // prod_id: pp.prod_id,
      // image: pp.image,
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
