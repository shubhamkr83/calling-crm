import { NextRequest, NextResponse } from 'next/server';

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export async function POST(request: NextRequest) {
  // Create response
  const response = NextResponse.json(
    { message: 'Logged out successfully' },
    { status: 200 }
  );

  // Clear the auth cookie by setting it to expire
  response.cookies.set({
    name: 'authToken',
    value: '',
    httpOnly: true,
    path: '/',
    maxAge: 0, // Immediately expire the cookie
  });

  return response;
}
