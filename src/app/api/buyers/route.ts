import { NextRequest, NextResponse } from 'next/server';
// import { requireAuthentication } from "@/lib/auth";
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    // Check if user is authenticated
    // const user = await requireAuth(request);
    // if (!user) {
    //   return NextResponse.json(
    //     { error: "Unauthorized access" },
    //     { status: 401 }
    //   );
    // }

    // Parse query parameters
    const searchParams = request.nextUrl.searchParams;
    const page = parseInt(searchParams.get('page') || '1', 10);
    const limit = parseInt(searchParams.get('limit') || '10', 10);
    // const email = searchParams.get("email");
    const skip = (page - 1) * limit;

    // Fetch buyers with pagination
    const buyers = await prisma.buyer.findMany({
      skip,
      take: limit,
      select: {
        id: true,
        name: true,
        phone: true,
        whatsapp_number: true,
        location: true,
        deals_in_category: true,
        key_account_manager: true,
        created_at: true,
      },
      orderBy: {
        created_at: 'desc',
      },
    });

    // Get total count for pagination
    const totalBuyers = await prisma.buyer.count();
    const totalPages = Math.ceil(totalBuyers / limit);

    return NextResponse.json({
      buyers: buyers.map((buyer: any) => ({
        ...buyer,
        created_at: buyer.created_at ? buyer.created_at.toISOString() : null,
      })),
      meta: {
        currentPage: page,
        totalPages,
        totalItems: totalBuyers,
        itemsPerPage: limit,
      },
    });
  } catch (error) {
    console.error('Error fetching buyers:', error);
    return NextResponse.json(
      { error: 'Error fetching buyers' },
      { status: 500 }
    );
  }
}
