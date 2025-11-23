import { prisma } from '@/lib/prisma';
import redisService from '@/lib/redis';
import { NextResponse } from 'next/server';
import { v4 as uuidv4 } from 'uuid';

interface LeadTransfer {
  current_opp_id?: string;
  buyer: string;
  status: string;
  task: string;
  requirement: string;
  notes: string;
  assigned_to: string;
  priority: string;
  name: string;
  location: string;
  source: string;
  type_of_retailer: string;
  opportunity_touched: string;
  context_transfer_link: string;
  created_at?: string;
  author: string;
  isreassigned: boolean;
}

export async function POST(request: Request) {
  try {
    const body: LeadTransfer = await request.json();

    let assigned_to = body.assigned_to;
    try {
      // const sareeList = await redisService.zrange(
      //   'AppCallersList::saree',
      //   0,
      //   -1,
      //   true
      // );
      // console.log('sareeList', sareeList);
      // const readymadeList = await redisService.zrange(
      //   'AppCallersList::readymade',
      //   0,
      //   -1,
      //   true
      // );
      // console.log('readymadeList', readymadeList);
      // console.log('body', body);
      if (assigned_to === 'saree') {
        const data = await redisService.zrange('AppCallersList::saree', 0, 0);
        console.log('AppCallersList::saree', data);
        assigned_to = data[0];
        await redisService.zincrby('AppCallersList::saree', 1, assigned_to);
        console.log('assigned_to', assigned_to);
      }
      if (assigned_to === 'readymade') {
        const data = await redisService.zrange(
          'AppCallersList::readymade',
          0,
          0
        );
        console.log('AppCallersList::readymade', data);
        assigned_to = data[0];
        await redisService.zincrby('AppCallersList::readymade', 1, assigned_to);
        console.log('assigned_to', assigned_to);
      }
    } catch (error) {
      console.error('Redis get error:', error);
    }
    // Create the activity record
    const activity = await prisma.buyer_opportunity.create({
      data: {
        id: uuidv4(),
        buyer: body.buyer,
        status: 'New',
        task: body.task,
        requirement: body.requirement,
        assigned_to: assigned_to,
        priority: body.priority,
        notes: body.notes,
        created_by: body.author,
        created_at: body.created_at ? new Date(body.created_at) : new Date(),
        updated_at: body.created_at ? new Date(body.created_at) : new Date(),
        name: body.name,
        location: body.location,
        score: 20000,
        source: body.source,
        type_of_retailer: body.type_of_retailer,
        opportunity_touched: body.opportunity_touched,
        context_transfer_link: body.context_transfer_link,
        isreassigned: true,
      },
    });

    // Update the original opportunity's Isreassigned column to "True" if current_opp_id is provided
    if (body.current_opp_id) {
      await prisma.buyer_opportunity.update({
        where: {
          id: body.current_opp_id,
        },
        data: {
          isreassigned: true,
          updated_at: new Date(),
        },
      });
    }

    return NextResponse.json(
      {
        success: true,
        data: activity,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('LeadTransfer API Error:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Internal server error',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}
