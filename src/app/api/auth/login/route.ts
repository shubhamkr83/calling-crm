import { NextRequest, NextResponse } from 'next/server';
// import { userService } from "@/lib/services/userService";
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    // Get query parameters
    const { searchParams } = new URL(request.url);
    const phone = searchParams.get('phone');
    console.log('Phone number:', phone);
    if (!phone) {
      return NextResponse.json(
        { error: 'Phone number is required' },
        { status: 400 }
      );
    }

    const modifiedPhone = phone?.startsWith('+91')
      ? phone.slice(3)
      : phone?.startsWith('0')
        ? phone.slice(1)
        : phone?.startsWith('91')
          ? phone.slice(2)
          : phone;
    const userEmail = await prisma.users.findFirst({
      where: {
        phone: BigInt(modifiedPhone),
      },
      select: {
        email: true,
      },
    });
    console.log('User email:', userEmail);

    return NextResponse.json(userEmail, { status: 200 });
  } catch (error) {
    console.error('Error fetching user', error);
    return NextResponse.json(
      { error: 'Failed to fetch user' },
      { status: 500 }
    );
  }
}

// Schema for login validation
// const loginSchema = z.object({
//   email: z.string().email("Invalid email address"),
//   password: z.string().min(1, "Password is required"),
// });

// Secret key for JWT - in production, use environment variable
// const JWT_SECRET =
//   process.env.JWT_SECRET || "bizup-secret-key-change-in-production";

// export async function POST(request: NextRequest) {
//   try {
//     const body = await request.json();

//     // Validate input
//     const validatedData = loginSchema.parse(body);

//     // Authenticate user
//     const user = await userService.authenticate(
//       validatedData.email,
//       validatedData.password
//     );

//     if (!user) {
//       return NextResponse.json(
//         { error: 'Invalid credentials' },
//         { status: 401 }
//       );
//     }

//     // Create JWT token
//     const token = sign(
//       {
//         id: user.id,
//         email: user.email,
//         name: user.Name,
//         role: user.Role
//       },
//       JWT_SECRET,
//       { expiresIn: '8h' }
//     );

//     // Set cookie with the token
//     const response = NextResponse.json(
//       {
//         message: 'Authentication successful',
//         user: {
//           id: user.id,
//           email: user.email,
//           name: user.Name,
//           role: user.Role
//         }
//       },
//       { status: 200 }
//     );

//     // Set HttpOnly cookie
//     response.cookies.set({
//       name: 'authToken',
//       value: token,
//       httpOnly: true,
//       path: '/',
//       sameSite: 'strict',
//       secure: process.env.NODE_ENV === 'production',
//       maxAge: 60 * 60 * 8 // 8 hours
//     });

//     return response;
//   } catch (error) {
//     console.error('Authentication error:', error);

//     if (error instanceof z.ZodError) {
//       return NextResponse.json(
//         { error: 'Validation error', details: error.errors },
//         { status: 400 }
//       );
//     }

//     return NextResponse.json(
//       { error: 'Authentication failed' },
//       { status: 500 }
//     );
//   }
// }
