// import { prisma } from "../prisma";

/**
 * Service for order-related operations using Prisma
 * This demonstrates how to use Prisma with an externally managed database
 */
// export const orderService = {
//   /**
//    * Get orders with optional filtering by buyer or seller
//    */
//   getOrders: async (params: {
//     buyerId?: string,
//     sellerId?: string,
//     page?: number,
//     limit?: number
//   }) => {
//     const { buyerId, sellerId, page = 1, limit = 100 } = params;

//     const skip = (page - 1) * limit;

//     const whereClause: any = {
//       is_deleted: { not: true }
//     };

//     if (buyerId) {
//       whereClause.buyer = buyerId;
//     }

//     if (sellerId) {
//       whereClause.seller = sellerId;
//     }

//     const [orders, total] = await Promise.all([
//       prisma.orders.findMany({
//         where: whereClause,
//         skip,
//         take: limit,
//         orderBy: { created_on: 'desc' },
//         select: {
//           id: true,
//           order_number: true,
//           order_status: true,
//           created_on: true,
//           created_by: true,
//           seller_name: true,
//           seller_phone_number: true,
//           buyer_name: true,
//           buyer_phone_number: true,
//           buyer_delivery_address: true,
//           goods_value: true,
//           product_details: true,
//           verification_video: true,
//           buyer_instruction: true
//         }
//       }),
//       prisma.orders.count({ where: whereClause })
//     ]);

//     return {
//       orders,
//       meta: {
//         total,
//         page,
//         limit,
//         totalPages: Math.ceil(total / limit)
//       }
//     };
//   },

//   /**
//    * Create a new order
//    */
//   createOrder: async (orderData: {
//     buyer_phone: string,
//     seller_phone: string,
//     goods_value: number,
//     product_details?: string,
//     buyer_instruction?: string
//   }) => {
//     // Find buyer
//     const buyer = await prisma.buyer.findUnique({
//       where: { phone: orderData.buyer_phone }
//     });

//     if (!buyer) {
//       throw new Error('Buyer not found');
//     }

//     // Generate a unique order number
//     const orderNumber = 'BIZ-' + Date.now().toString().substring(0, 10);

//     // Create the order
//     const newOrder = await prisma.orders.create({
//       data: {
//         order_number: orderNumber,
//         order_status: 'PROPOSAL_CREATED',
//         buyer: buyer.id,
//         buyer_name: buyer.name || 'Unknown',
//         buyer_phone_number: orderData.buyer_phone,
//         seller_phone_number: orderData.seller_phone,
//         goods_value: orderData.goods_value,
//         product_details: orderData.product_details || '',
//         buyer_instruction: orderData.buyer_instruction || '',
//         created_on: new Date(),
//         created_by: 'prisma-api',
//         id: undefined // Let the database generate this with uuid_generate_v4()
//       }
//     });

//     return newOrder;
//   },

//   /**
//    * Get order by ID
//    */
//   getOrderById: async (id: string) => {
//     return await prisma.orders.findUnique({
//       where: { id }
//     });
//   },

//   /**
//    * Update order status
//    */
//   updateOrderStatus: async (id: string, status: string) => {
//     return await prisma.orders.update({
//       where: { id },
//       data: {
//         order_status: status,
//         updated_on: new Date(),
//         updated_by: 'prisma-api'
//       }
//     });
//   }
// };
