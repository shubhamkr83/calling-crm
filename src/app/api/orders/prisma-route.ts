// import { NextRequest, NextResponse } from "next/server";
// import { orderService } from "@/lib/services/orderService";
// import { z } from "zod";

// // Schema for order creation validation
// const createOrderSchema = z.object({
//   buyer_phone: z.string().min(1, "Buyer phone is required"),
//   seller_phone: z.string().min(1, "Seller phone is required"),
//   goods_value: z.number().positive("Goods value must be positive"),
//   product_details: z.string().optional(),
//   buyer_instruction: z.string().optional(),
// });

// /**
//  * Get orders with optional filtering
//  * Example of using Prisma with externally managed database
//  */
// export async function GET(request: NextRequest) {
//   try {
//     // Get query parameters
//     const { searchParams } = new URL(request.url);
//     const buyerId = searchParams.get("buyerId");
//     const sellerId = searchParams.get("sellerId");
//     const page = searchParams.get("page")
//       ? parseInt(searchParams.get("page")!)
//       : 1;
//     const limit = searchParams.get("limit")
//       ? parseInt(searchParams.get("limit")!)
//       : 100;

//     // Use the Prisma service to fetch orders
//     const result = await orderService.getOrders({
//       buyerId: buyerId || undefined,
//       sellerId: sellerId || undefined,
//       page,
//       limit,
//     });

//     return NextResponse.json(result, { status: 200 });
//   } catch (error) {
//     console.error("Error fetching orders:", error);
//     return NextResponse.json(
//       { error: "Failed to fetch orders" },
//       { status: 500 }
//     );
//   }
// }

// /**
//  * Create a new order
//  * Example of using Prisma with externally managed database
//  */
// export async function POST(request: NextRequest) {
//   try {
//     const body = await request.json();

//     // Validate input
//     const validatedData = createOrderSchema.parse(body);

//     try {
//       // Use the Prisma service to create an order
//       const newOrder = await orderService.createOrder(validatedData);

//       return NextResponse.json(
//         { message: "Order created successfully", order: newOrder },
//         { status: 201 }
//       );
//     } catch (error: any) {
//       if (error.message === "Buyer not found") {
//         return NextResponse.json({ error: "Buyer not found" }, { status: 404 });
//       }
//       throw error;
//     }
//   } catch (error) {
//     console.error("Error creating order:", error);

//     if (error instanceof z.ZodError) {
//       return NextResponse.json(
//         { error: "Validation error", details: error.errors },
//         { status: 400 }
//       );
//     }

//     return NextResponse.json(
//       { error: "Failed to create order" },
//       { status: 500 }
//     );
//   }
// }
