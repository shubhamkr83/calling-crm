
import { PrismaClient } from '@prisma/client';
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// const prisma = new PrismaClient({
//   log: ['info'],
// });

export async function GET(request: Request) {
  try {
    await Promise.all([prisma.users.findMany()]);
    const metrics = await prisma.$metrics.json();
    return NextResponse.json(metrics);
  } catch (error) {
    console.error('Error fetching metrics:', error);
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
