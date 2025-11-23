import { prisma } from '@/lib/prisma';
import { NextResponse } from 'next/server';

// Define the request body type based on the form fields
interface MiniCloserFormData {
  opportunity_id: string;
  user_id: string;
  phone_number: string;
  intensity_connect: string;
  retailer_status: string | undefined;
  name?: string;
  location?: string;
  preferred_product?: string[];
  next_follow_up?: string;
  additional_notes?: string;
  assigned_to?: string;
}

// Validation function
function validateFormData(data: MiniCloserFormData): string[] {
  const errors: string[] = [];

  if (data.retailer_status === 'Retailer') {
    if (!data.intensity_connect?.trim()) {
      errors.push('Intensity of Connect is required');
    }
  }

  return errors;
}

export async function POST(request: Request) {
  try {
    const body: MiniCloserFormData = await request.json();

    console.log('Received form data:', body);
    const validationErrors = validateFormData(body);

    if (validationErrors.length > 0) {
      return NextResponse.json(
        {
          success: false,
          error: 'Validation failed',
          details: validationErrors,
        },
        { status: 400 }
      );
    }

    // Define types for our raw query results
    type BuyerResult = {
      phone: string;
    }[];

    // Check if buyer exists using raw query with proper typing
    const existingBuyer = await prisma.$queryRaw<BuyerResult>`
    SELECT phone FROM buyer WHERE phone = ${body.phone_number}`;
    if (!existingBuyer || existingBuyer.length === 0) {
      return NextResponse.json(
        {
          success: false,
          error: 'Buyer not found with this phone number',
        },
        { status: 404 }
      );
    }

    const assignedTo = body.assigned_to;

    const newStatus = body.retailer_status;

    const nextFollowUp = body.next_follow_up
      ? new Date(body.next_follow_up) // Convert ISO string to Date object
      : null;
    // Convert preferred_product array to comma-separated string
    const preferredProductString = Array.isArray(body.preferred_product)
      ? body.preferred_product.join(',')
      : '';

    // Execute raw SQL queries in transaction
    const result = await prisma.$transaction(async (tx) => {
      // Update buyer if needed
      if (body.retailer_status === 'Retailer') {
        await tx.$executeRaw`
          UPDATE buyer 
          SET 
            name = ${body.name},
            location = ${body.location || null},
            type_of_retailer = 'Retailer',
            notes = ${body.additional_notes || null},
            preferred_product = ${preferredProductString},
            updated_at = NOW()
          WHERE phone = ${body.phone_number}
        `;
      } else if (body.retailer_status === 'Single Piece') {
        await tx.$executeRaw`
          UPDATE buyer 
          SET 
            name = ${body.name},
            type_of_retailer = 'Single Piece',
            notes = ${body.additional_notes},
            updated_at = NOW()
          WHERE phone = ${body.phone_number}
        `;
      } else if (body.retailer_status === undefined) {
        await tx.$executeRaw`
          UPDATE buyer 
          SET 
            name = ${body.name},
            type_of_retailer = '',
            notes = ${body.additional_notes},
            updated_at = NOW()
          WHERE phone = ${body.phone_number}
        `;
      }
      // Update buyer_opportunity status with intensity_connect value
      // Set status to 'Lead dropped – give up' if retailer_status is 'Single Piece'
      const opportunityStatus =
        body.retailer_status === 'Single Piece'
          ? 'Lead dropped – give up'
          : body.intensity_connect;

      const updatedOpportunity = await tx.$executeRaw`
        UPDATE buyer_opportunity 
        SET 
          name = ${body.name},
          type_of_retailer = ${newStatus},
          status = ${opportunityStatus},
          location = ${body.location || null},
          notes = ${body.additional_notes},
          next_followup = ${nextFollowUp},
          updated_at = NOW(),
          requirement = ${preferredProductString},
          updated_by = ${assignedTo},
          opportunity_touched = true
        WHERE 
          id = ${body.opportunity_id} 
      `;

      return {
        buyer_updated: true,
        opportunity_updated: updatedOpportunity > 0,
        opportunity_touched: true,
        form_data_logged: true,
      };
    });

    return NextResponse.json(
      {
        success: true,
        message: 'Mini Closer Form submitted successfully',
        data: {
          phone_number: body.phone_number,
          ...result,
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

export async function GET(request: Request) {
  try {
    // Extract query parameters
    const { searchParams } = new URL(request.url);
    const assignedToEmail = searchParams.get('email');
    console.log('searchparams', searchParams);
    console.log('assignedToEmail', assignedToEmail);
    // Calculate date range

    // Define the type for our raw query result
    type OpportunityRawResult = {
      id: string;
      buyer: string;
      status: string;
      created_at: Date;
      updated_at: Date;
      assigned_to: string;
      priority: number;
      user_id: string;
      name: string;
      location: string;
      notes: string;
      source: string;
      context_transfer_link: string;
      score: number;
      type_of_retailer: string;
      istransactingbuyer: string;
      preferred_product: string;
      next_followup: Date;
      last_transaction_date: Date;
      zone: string;
    };

    // First get all opportunities
    const opportunities = await prisma.$queryRaw<OpportunityRawResult[]>`
      SELECT 
        bo.id,
        bo.buyer, 
        bo.status, 
        bo.created_at, 
        bo.updated_at,
        bo.assigned_to,
        bo.priority,
        b.user_id,
        bo.name,
        b.location,
        bo.notes,
        b.type_of_retailer,
        b.istransactingbuyer,
        b.last_transaction_date,
        b.preferred_product,
        bo.source,
        bo.next_followup,
        bo.context_transfer_link,
        bo.score,
        b.zone
      FROM 
        buyer_opportunity bo
      JOIN 
        buyer b ON bo.buyer = b.phone
      WHERE 
        bo.assigned_to = ${assignedToEmail} 
        AND bo.status NOT IN ('Order placed', 'Not Interested', 'Payment Done on App', 'Lead dropped - give up', 'Lead dropped – give up')
        AND (b.type_of_retailer IS NULL OR b.type_of_retailer NOT IN ('Singlepiece', 'Single Piece')) 
      ORDER BY 
        bo.created_at DESC
    `;

    // Transform data to include buyer information
    const formattedData = opportunities.map((opp) => ({
      opportunity_id: opp.id,
      user_id: opp.user_id,
      phone_number: opp.buyer,
      name: opp.name,
      location: opp.location,
      notes: opp.notes,
      status: opp.status,
      type_of_retailer: opp.type_of_retailer,
      assigned_to: opp.assigned_to,
      priority: opp.priority,
      created_at: opp.created_at,
      updated_at: opp.updated_at,
      source: opp.source,
      context_transfer_link: opp.context_transfer_link,
      score: opp.score,
      next_followup: opp.next_followup ? opp.next_followup.toISOString() : null,
      istransactingbuyer: opp.istransactingbuyer,
      preferred_product: opp.preferred_product,
      last_transaction_date: opp.last_transaction_date
        ? opp.last_transaction_date.toISOString()
        : null,
      zone: opp.zone,
      // date_times: opp.date_times.map((date) => date.toISOString()), // Array of all dates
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
