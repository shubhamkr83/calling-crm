import { prisma } from '@/lib/prisma';
import { redisService, RedisService } from '@/lib/redis';
import { NextResponse } from 'next/server';
import { v4 as uuidv4 } from 'uuid';
// import { UserContext } from '@/state';
// const redisService = new RedisService();
interface LeadCreate {
  phone: string;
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
  created_at: string;
  next_followup: string;
  created_by: string;
  update_buyer?: boolean;
}

export async function POST(request: Request) {
  try {
    const body: LeadCreate = await request.json();
    // const user = UserContext();`
    let assigned = body.assigned_to;
    try {
      if (assigned === 'Saree') {
        const data = await redisService.zrange('AppCallersList::saree', 0, 0);
        console.log('AppCallersList::saree', data);
        assigned = data[0];
        await redisService.zincrby('AppCallersList::saree', 1, assigned);
      } else if (assigned === 'Readymade') {
        const data = await redisService.zrange(
          'AppCallersList::readymade',
          0,
          0
        );
        console.log('AppCallersList::readymade', data);
        assigned = data[0];
        await redisService.zincrby('AppCallersList::readymade', 1, assigned);
      }
    } catch (error) {
      console.error('Redis get error:', error);
    }

    // Create the activity record
    const activity = await prisma.buyer_opportunity.create({
      data: {
        id: uuidv4(),
        buyer: body.phone,
        name: body.name,
        location: body.location,
        task: body.task,
        status: 'New',
        requirement: body.requirement,
        assigned_to: assigned,
        priority: '10',
        notes: body.notes,
        created_by: body.created_by,
        created_at: body.created_at ? new Date(body.created_at) : new Date(),
        updated_at: body.created_at ? new Date(body.created_at) : new Date(),
        score: 20000,
        source: 'Manual',
        type_of_retailer: body.type_of_retailer,
        opportunity_touched: 'false',
        next_followup: body.next_followup,
        context_transfer_link: body.context_transfer_link,
      },
    });

    // Update existing buyer record only if update_buyer flag is true
    let buyer = null;
    if (body.update_buyer === true) {
      buyer = await prisma.buyer.update({
        where: { phone: body.phone },
        data: {
          name: body.name,
          notes: body.notes,
          updated_at: new Date(),
        },
      });
    }

    return NextResponse.json(
      {
        success: true,
        data: {
          ...activity,
          buyer,
        },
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
