import { prisma } from '@/lib/prisma';
import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  try {
    // const phone_number = '+917970467534';
    const { searchParams } = new URL(request.url);
    const phone_number = searchParams.get('number');

    // Validate that phone_number parameter is provided
    if (!phone_number) {
      return NextResponse.json(
        {
          success: false,
          error:
            'Phone number parameter is required. Please provide ?number=<phone_number>',
        },
        {
          status: 400,
        }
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

    // Define the type for our raw query result
    type OrdersDetailsRawResult = {
      order_number: string;
      order_status: string;
      buyer_phone_number: string;
      seller_name: string;
      product_details: string[];
      goods_value: number;
      created_on: string;
      status_order_created_done_on: string;
    };

    const orderDetails = await prisma.$queryRaw<OrdersDetailsRawResult[]>`
      SELECT
        order_number,
        order_status,
        buyer_phone_number,
        seller_name,
        product_details,
        goods_value,
        created_on,
        status_order_created_done_on
      FROM orders
      WHERE
        buyer_phone_number = ${processedPhoneNumber}
      ORDER BY
        created_on desc;
    `;

    console.log('Query executed, found orders:', orderDetails.length);

    // Convert BigInt to string in the response
    const formatOrdersData = (opp: OrdersDetailsRawResult) => ({
      order_number: opp.order_number,
      order_status: opp.order_status,
      buyer_phone_number: opp.buyer_phone_number,
      seller_name: opp.seller_name,
      product_details: opp.product_details,
      goods_value: Number(opp.goods_value),
      created_on: opp.created_on,
      status_order_created_done_on: opp.status_order_created_done_on,
    });

    const responseData = {
      orders_details: orderDetails.map(formatOrdersData),
    };

    return NextResponse.json(
      {
        success: true,
        data: responseData,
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
