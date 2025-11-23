import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { z } from 'zod';

// Schema for order creation validation
const createOrderSchema = z.object({
  buyer_phone: z.string().min(1, "Buyer phone is required"),
  seller_phone: z.string().min(1, "Seller phone is required"),
  goods_value: z.number().positive("Goods value must be positive"),
  product_details: z.string().optional(),
  buyer_instruction: z.string().optional(),
});

export async function GET(request: NextRequest) {
  try {
    // Get query parameters
    const { searchParams } = new URL(request.url);
    const buyerId = searchParams.get('buyerId');
    const sellerId = searchParams.get('sellerId');
    
    // Build query based on parameters
    let sql = `
      SELECT 
        id, 
        order_number, 
        order_status,
        created_on,
        created_by,
        seller_name,
        seller_phone_number,
        buyer_name,
        buyer_phone_number,
        buyer_delivery_address,
        goods_value,
        product_details,
        verification_video,
        buyer_instruction
      FROM orders
      WHERE is_deleted IS NOT TRUE
    `;
    
    const params: any[] = [];
    
    if (buyerId) {
      sql += params.length ? ' AND buyer = $' + (params.length + 1) : ' AND buyer = $1';
      params.push(buyerId);
    }
    
    if (sellerId) {
      sql += params.length ? ' AND seller = $' + (params.length + 1) : ' AND seller = $1';
      params.push(sellerId);
    }
    
    sql += ' ORDER BY created_on DESC LIMIT 100';
    
    // Execute the query
    const result = await query(sql, params);
    
    return NextResponse.json({ orders: result.rows }, { status: 200 });
  } catch (error) {
    console.error('Error fetching orders:', error);
    return NextResponse.json(
      { error: 'Failed to fetch orders' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // Validate input
    const validatedData = createOrderSchema.parse(body);
    
    // Check if buyer exists
    const buyerResult = await query(
      'SELECT * FROM buyer WHERE phone = $1',
      [validatedData.buyer_phone]
    );
    
    if (buyerResult.rows.length === 0) {
      return NextResponse.json(
        { error: 'Buyer not found' },
        { status: 404 }
      );
    }
    
    // Get buyer data
    const buyer = buyerResult.rows[0];
    
    // Generate a unique order number
    const orderNumber = 'BIZ-' + Date.now().toString().substring(0, 10);
    
    // Insert the new order
    const insertResult = await query(
      `INSERT INTO orders 
       (
         order_number, 
         order_status, 
         buyer, 
         buyer_name, 
         buyer_phone_number, 
         seller_phone_number,
         goods_value, 
         product_details, 
         buyer_instruction,
         created_on, 
         created_by,
         id
       ) 
       VALUES ($1, 'PROPOSAL_CREATED', $2, $3, $4, $5, $6, $7, $8, NOW(), 'api', uuid_generate_v4()) 
       RETURNING *`,
      [
        orderNumber,
        buyer.id,
        buyer.name || 'Unknown',
        validatedData.buyer_phone,
        validatedData.seller_phone,
        validatedData.goods_value,
        validatedData.product_details || '',
        validatedData.buyer_instruction || ''
      ]
    );
    
    const newOrder = insertResult.rows[0];
    
    return NextResponse.json(
      { message: 'Order created successfully', order: newOrder },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error creating order:', error);
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation error', details: error.errors },
        { status: 400 }
      );
    }
    
    return NextResponse.json(
      { error: 'Failed to create order' },
      { status: 500 }
    );
  }
}
