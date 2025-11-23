import { NextResponse } from 'next/server';
import { query } from '@/lib/db';

export async function GET() {
  try {
    // Test the database connection
    const dbStatus = await query('SELECT NOW()');
    
    return NextResponse.json(
      { 
        message: 'BizUp API is running',
        version: '1.0.0',
        database: 'Connected',
        serverTime: dbStatus.rows[0].now,
        endpoints: [
          '/api/users',
          '/api/businesses',
          '/api/orders'
        ]
      }, 
      { status: 200 }
    );
  } catch (error) {
    console.error('Database connection error:', error);
    return NextResponse.json(
      { 
        message: 'BizUp API is running',
        version: '1.0.0',
        database: 'Connection Error',
        error: error instanceof Error ? error.message : 'Unknown error',
        endpoints: [
          '/api/users',
          '/api/businesses',
          '/api/orders'
        ]
      }, 
      { status: 200 }
    );
  }
}
