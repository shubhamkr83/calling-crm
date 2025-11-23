import { prisma } from '../prisma';

/**
 * Service for buyer-related operations using Prisma
 * This demonstrates how to use Prisma with an externally managed database
 */
export const buyerService = {
  /**
   * Find a buyer by phone number
   */
  findBuyerByPhone: async (phone: string) => {
    return await prisma.buyer.findUnique({
      where: { phone }
    });
  },

  /**
   * Get all buyers with pagination
   */
  getAllBuyers: async (page = 1, limit = 10) => {
    const skip = (page - 1) * limit;
    
    const [buyers, total] = await Promise.all([
      prisma.buyer.findMany({
        skip,
        take: limit,
        orderBy: { created_at: 'desc' },
        select: {
          id: true,
          name: true,
          phone: true, 
          whatsapp_number: true,
          location: true,
          deals_in_category: true,
          key_account_manager: true,
          created_at: true
        }
      }),
      prisma.buyer.count()
    ]);
    
    return {
      buyers,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit)
      }
    };
  },

  /**
   * Filter buyers by criteria
   */
  filterBuyers: async (
    criteria: {
      location?: string;
      deals_in_category?: string;
      key_account_manager?: string;
    }, 
    page = 1, 
    limit = 10
  ) => {
    const skip = (page - 1) * limit;
    
    const whereClause: any = {};
    
    if (criteria.location) {
      whereClause.location = { contains: criteria.location };
    }
    
    if (criteria.deals_in_category) {
      whereClause.deals_in_category = { contains: criteria.deals_in_category };
    }
    
    if (criteria.key_account_manager) {
      whereClause.key_account_manager = criteria.key_account_manager;
    }
    
    const [buyers, total] = await Promise.all([
      prisma.buyer.findMany({
        where: whereClause,
        skip,
        take: limit,
        orderBy: { created_at: 'desc' },
        select: {
          id: true,
          name: true,
          phone: true,
          whatsapp_number: true,
          location: true,
          deals_in_category: true,
          key_account_manager: true,
          created_at: true
        }
      }),
      prisma.buyer.count({ where: whereClause })
    ]);
    
    return {
      buyers,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit)
      }
    };
  }
};
