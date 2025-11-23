import { NextRequest, NextResponse } from 'next/server';
import { getBizupDB } from '@/services/bizupdb';
import { ObjectId } from 'mongodb';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userid = searchParams.get('userid');

    if (!userid) {
      return NextResponse.json(
        { error: 'userid parameter is required' },
        { status: 400 }
      );
    }

    // Convert userid to ObjectId for MongoDB query
    let buyerObjectId;
    try {
      buyerObjectId = new ObjectId(userid);
    } catch (error) {
      return NextResponse.json(
        { error: 'Invalid userid format. Must be a valid ObjectId.' },
        { status: 400 }
      );
    }

    // Get the buyintents collection from bizup database with connection validation
    let db;
    try {
      console.log('Connecting to MongoDB for buyintents...');
      db = await getBizupDB();
      console.log('Successfully connected to MongoDB');
    } catch (connectionError) {
      console.error('MongoDB connection failed:', connectionError);
      return NextResponse.json(
        {
          success: false,
          error: 'Database connection failed',
          message:
            connectionError instanceof Error
              ? connectionError.message
              : 'Unable to connect to database',
          details: 'Please check MongoDB server status and connection string',
        },
        { status: 503 }
      );
    }

    const buyintentTable = db.collection('buyintents');

    // Query buyintents for the specific user
    const buyintents = await buyintentTable
      .find(
        { buyerId: buyerObjectId },
        {
          projection: {
            _id: 1,
            status: 1,
            sellerId: 1,
            buyerId: 1,
            createdAt: 1,
            updatedAt: 1,
            // catalogs: 1,
          },
        }
      )
      .sort({ createdAt: -1 })
      .toArray();

    // Transform the response to match the required format
    const response = buyintents.map((buyintent) => ({
      id: buyintent._id,
      status: buyintent.status,
      sellerId: buyintent.sellerId,
      buyerId: buyintent.buyerId,
      createdAt: buyintent.createdAt,
      updatedAt: buyintent.updatedAt,
      // catalogs: buyintent.catalogs,
    }));

    return NextResponse.json(
      {
        success: true,
        data: response,
        count: response.length,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Error fetching user buyintents:', error);

    // Check if it's a connection timeout specifically
    const isTimeoutError =
      error instanceof Error &&
      (error.message.includes('ETIMEDOUT') ||
        error.message.includes('timeout') ||
        error.message.includes('connection'));

    return NextResponse.json(
      {
        success: false,
        error: 'Failed to fetch user buyintents',
        message: error instanceof Error ? error.message : 'Unknown error',
        ...(isTimeoutError && {
          troubleshooting: {
            issue: 'Database connection timeout',
            suggestions: [
              'Check if MongoDB server is running',
              'Verify MONGO_BASE_URI environment variable',
              'Check network connectivity to MongoDB server',
              'Verify firewall/security group settings',
            ],
          },
        }),
      },
      { status: isTimeoutError ? 503 : 500 }
    );
  }
}
