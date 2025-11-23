// This file contains examples of how to use the dbHelpers in your API routes
import {
  count,
  create,
  findMany,
  findOne,
  OrderBy,
  rawQuery,
  softDelete,
  transaction,
  update,
  WhereCondition
} from './dbHelpers';

/**
 * Example: Fetching users with filters
 */
export async function getUsersExample() {
  // Define conditions
  const whereConditions: WhereCondition[] = [
    { field: 'is_seller', value: true },
    { field: 'segment', value: 1, logicalOperator: 'AND' }
  ];

  // Define sorting
  const orderByOptions: OrderBy[] = [
    { field: 'created_at', direction: 'DESC' }
  ];

  // Execute the query
  const users = await findMany('users', {
    fields: ['user_id', 'user_name', 'business_name', 'phone_number'],
    where: whereConditions,
    orderBy: orderByOptions,
    pagination: { limit: 20, offset: 0 }
  });

  return users;
}

/**
 * Example: Finding a single user by ID
 */
export async function getUserByIdExample(userId: string) {
  const user = await findOne('users', {
    where: [{ field: 'user_id', value: userId }]
  });

  return user;
}

/**
 * Example: Creating a new buyer
 */
export async function createBuyerExample(data: any) {
  // Format data correctly for insert
  const buyerData = {
    phone: data.phone,
    name: data.name,
    user_id: data.userId || 'uuid_generate_v4()', // Using PostgreSQL function
    p_id: 'uuid_generate_v4()', // Using PostgreSQL function
    created_at: new Date(),
    created_by: data.createdBy || 'api'
  };

  // Create the buyer
  const newBuyer = await create('buyer', buyerData);
  return newBuyer;
}

/**
 * Example: Updating a buyer
 */
export async function updateBuyerExample(id: string, data: any) {
  // Only include fields that are being updated
  const updateData = {
    name: data.name,
    location: data.location,
    updated_at: new Date(),
    updated_by: data.updatedBy || 'api'
  };

  // Update the buyer
  const updatedBuyers = await update('buyer', updateData, {
    where: [{ field: 'id', value: id }]
  });

  return updatedBuyers[0]; // Return the first (and should be only) updated record
}

/**
 * Example: Soft deleting a record
 */
export async function softDeleteBuyerExample(id: string) {
  const deleted = await softDelete('buyer', {
    where: [{ field: 'id', value: id }]
  });

  return deleted[0];
}

/**
 * Example: Counting records
 */
export async function countBuyersExample() {
  const totalBuyers = await count('buyer');
  return totalBuyers;
}

/**
 * Example: Using joins
 */
export async function getBuyerWithOpportunitiesExample(buyerId: string) {
  const results = await findMany('buyer', {
    fields: [
      'buyer.id', 
      'buyer.name', 
      'buyer.phone', 
      'buyer_opportunity.id as opportunity_id', 
      'buyer_opportunity.requirement',
      'buyer_opportunity.status'
    ],
    joins: [
      {
        type: 'LEFT',
        table: 'buyer_opportunity',
        on: { leftField: 'buyer.id', rightField: 'buyer_opportunity.buyer' }
      }
    ],
    where: [{ field: 'buyer.id', value: buyerId }]
  });

  return results;
}

/**
 * Example: Using a transaction
 */
export async function createBuyerWithOpportunityExample(data: any) {
  return await transaction(async (client) => {
    // Create buyer
    const buyerResult = await client.query(`
      INSERT INTO buyer (name, phone, user_id, p_id, created_at, created_by)
      VALUES ($1, $2, uuid_generate_v4(), uuid_generate_v4(), NOW(), $3)
      RETURNING *
    `, [data.name, data.phone, data.createdBy || 'api']);
    
    const buyer = buyerResult.rows[0];
    
    // Create opportunity
    const opportunityResult = await client.query(`
      INSERT INTO buyer_opportunity 
      (buyer, name, requirement, p_id, created_at, created_by, user_id)
      VALUES ($1, $2, $3, uuid_generate_v4(), NOW(), $4, $5)
      RETURNING *
    `, [
      buyer.id,
      data.opportunityName,
      data.requirement || '',
      data.createdBy || 'api',
      buyer.user_id
    ]);
    
    const opportunity = opportunityResult.rows[0];
    
    return {
      buyer,
      opportunity
    };
  });
}

/**
 * Example: Using raw SQL for complex queries
 */
export async function getAdvancedBuyerStatsExample() {
  const results = await rawQuery(`
    SELECT 
      COUNT(*) as total_buyers,
      COUNT(CASE WHEN istransactingbuyer = true THEN 1 END) as transacting_buyers,
      COUNT(CASE WHEN digital_order = true THEN 1 END) as digital_buyers,
      AVG(EXTRACT(EPOCH FROM (NOW() - created_at)) / 86400)::INTEGER as avg_buyer_age_days
    FROM buyer
    WHERE is_deleted IS NOT TRUE
  `);
  
  return results[0];
}
