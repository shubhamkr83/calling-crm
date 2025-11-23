import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { z } from 'zod';

// Schema for user creation validation
const createUserSchema = z.object({
  email: z.string().email(),
  name: z.string().optional(),
  password: z.string().min(6),
  role: z.enum(['ADMIN', 'USER', 'MANAGER']).optional(),
});

export async function GET() {
  try {
    const result = await query(`
      SELECT 
        user_id, 
        user_name as name, 
        phone_number, 
        business_name, 
        created_at, 
        updated_at 
      FROM users 
      WHERE is_deleted IS NOT TRUE 
      LIMIT 100
    `);
    
    return NextResponse.json({ users: result.rows }, { status: 200 });
  } catch (error) {
    console.error('Error fetching users:', error);
    return NextResponse.json(
      { error: 'Failed to fetch users' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // Validate input
    const validatedData = createUserSchema.parse(body);
    
    // Check if user with email/phone already exists
    const existingUserResult = await query(
      'SELECT * FROM buyer WHERE phone = $1',
      [validatedData.email] // Using email field as phone in this case
    );
    
    if (existingUserResult.rows.length > 0) {
      return NextResponse.json(
        { error: 'User with this phone/email already exists' },
        { status: 400 }
      );
    }
    
    // Insert the new user
    const insertResult = await query(
      `INSERT INTO buyer 
       (phone, name, user_id, p_id, created_at, created_by) 
       VALUES ($1, $2, uuid_generate_v4(), uuid_generate_v4(), NOW(), 'api') 
       RETURNING *`,
      [validatedData.email, validatedData.name || '']
    );
    
    const newUser = insertResult.rows[0];
    
    return NextResponse.json(
      { message: 'User created successfully', user: newUser },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error creating user:', error);
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation error', details: error.errors },
        { status: 400 }
      );
    }
    
    return NextResponse.json(
      { error: 'Failed to create user' },
      { status: 500 }
    );
  }
}
