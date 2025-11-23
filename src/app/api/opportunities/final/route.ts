import { prisma } from '@/lib/prisma';
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const body: any = await request.json();
    console.log(body);

    // Determine the new status based on intensity_connect
    // const newStatus = body.new_status;

    // STEPS:
    // for type: 'close'
    // lead status:'Lead dropped – give up' and update notes
    // for type: 'extend'
    // lead status:'Lead dropped – give up' and update notes
    // create the copy of the same opportunity
    // keep status as `status`
    // -----------------------------

    // Execute raw SQL queries in transaction
    const result = await prisma.$transaction(async (tx) => {
      // let newOpportunity = null; // if required
      // if type is close we change lead status to 'Lead dropped – give up' and update notes
      if (body.action === 'close') {
        await tx.buyer_opportunity.update({
          where: {
            id: body.opportunity_id,
          },
          data: {
            status: 'Lead dropped – give up',
            notes: body.notes,
            reason_for_lead_dropped: body?.full_closure_reason,
            updated_at: new Date(),
          },
        });
      } else if (body.action === 'extend') {
        // const bo = await tx.buyer_opportunity.findUnique({
        //   where: {
        //     id: body.opportunity_id,
        //   },
        // });
        // if type is extend we change lead status to 'Lead dropped – give up' and update notes and next follow up date and then in the next block we create a new lead with same details
        // newOpportunity = await tx.buyer_opportunity.create({
        //   data: {
        //     buyer: bo?.buyer,
        //     assigned_to: bo?.assigned_to,
        //     source: bo?.source,
        //     context_transfer_link: bo?.context_transfer_link,
        //     task: bo?.task,
        //     requirement: bo?.requirement,
        //     status: newStatus, // receiving from form
        //     priority: bo?.priority,
        //     name: bo?.name,
        //     location: bo?.location,
        //     notes: bo?.notes,
        //     next_followup: new Date(body.next_follow_up),

        //     created_by: bo?.assigned_to,
        //     updated_by: bo?.assigned_to,
        //     created_at: new Date(),
        //     updated_at: new Date(),
        //     // dont know if these were needed
        //     video_viewed: bo?.video_viewed,
        //     enquiry_count: bo?.enquiry_count,
        //     order_in_chat: bo?.order_in_chat,
        //     wa_launched: bo?.wa_launched,
        //     stage_in_chat: bo?.stage_in_chat,
        //     chat_enabled: bo?.chat_enabled,
        //     score: bo?.score,
        //     type_of_retailer: bo?.type_of_retailer,
        //   },
        // });
        console.log('date', new Date(body.next_follow_up));
        await tx.buyer_opportunity.update({
          where: {
            id: body.opportunity_id,
          },
          data: {
            status: 'Lead dropped – give up',
            notes: `Lead extended ${body?.notes ? `-${body?.notes}` : ''}`,
            next_followup: new Date(body.next_follow_up),
            updated_at: new Date(),
          },
        });
      }

      // Update buyer if needed
      return {
        status: body.action === 'close' ? 'Lead closed' : 'Lead extended',
        opportunity_updated: body.opportunity_id,
      };
    });
    console.log('result', result);

    return NextResponse.json(
      {
        success: true,
        message:
          body.action === 'close'
            ? 'Opportunity closed successfully'
            : 'Opportunity extended successfully',
        data: {
          status: result?.status,
          opportunity_id: result?.opportunity_updated,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('POST API Error:', error);

    // Handle specific Prisma errors
    if (error instanceof Error) {
      if (error.message.includes('Unique constraint')) {
        return NextResponse.json(
          {
            success: false,
            error: 'Duplicate entry found',
            details: error.message,
          },
          { status: 409 }
        );
      }

      if (error.message.includes('Foreign key constraint')) {
        return NextResponse.json(
          {
            success: false,
            error: 'Related record not found',
            details: error.message,
          },
          { status: 400 }
        );
      }
    }

    return NextResponse.json(
      {
        success: false,
        error: 'Internal server error',
        details:
          error instanceof Error ? error.message : 'Unknown error occurred',
      },
      { status: 500 }
    );
  }
}
