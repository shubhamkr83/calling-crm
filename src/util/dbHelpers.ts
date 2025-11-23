import { query, pool } from '@/lib/db';

/**
 * Types for database operations
 */
export type WhereCondition = {
  field: string;
  value: any;
  operator?: string; // =, >, <, >=, <=, LIKE, etc. (defaults to =)
  logicalOperator?: 'AND' | 'OR'; // Relationship to the previous condition (defaults to AND)
};

export type OrderBy = {
  field: string;
  direction?: 'ASC' | 'DESC'; // defaults to ASC
};

export type Pagination = {
  limit?: number;
  offset?: number;
};

export type QueryOptions = {
  where?: WhereCondition[];
  orderBy?: OrderBy[];
  fields?: string[];
  pagination?: Pagination;
  includeDeleted?: boolean; // For tables with is_deleted field
  groupBy?: string[];
  having?: string;
  joins?: Join[];
};

export type Join = {
  type: 'INNER' | 'LEFT' | 'RIGHT' | 'FULL';
  table: string;
  on: {
    leftField: string;
    rightField: string;
  };
  alias?: string;
};

export type InsertData = Record<string, any>;
export type UpdateData = Record<string, any>;

/**
 * Find multiple records from a table
 */
export async function findMany(
  tableName: string,
  options: QueryOptions = {}
) {
  try {
    const {
      fields = ['*'],
      where = [],
      orderBy = [],
      pagination = { limit: 100, offset: 0 },
      includeDeleted = false,
      groupBy = [],
      having = '',
      joins = []
    } = options;

    // Build SELECT clause
    let sql = `SELECT ${fields.join(', ')} FROM ${tableName}`;

    // Build JOIN clauses
    if (joins.length > 0) {
      joins.forEach(join => {
        const joinAlias = join.alias ? ` AS ${join.alias}` : '';
        sql += ` ${join.type} JOIN ${join.table}${joinAlias} ON ${join.on.leftField} = ${join.on.rightField}`;
      });
    }

    // Build WHERE clause
    const params: any[] = [];
    let whereClause = '';

    where.forEach((condition, index) => {
      const operator = condition.operator || '=';
      const logicalOp = index === 0 ? 'WHERE' : (condition.logicalOperator || 'AND');
      
      params.push(condition.value);
      whereClause += ` ${logicalOp} ${condition.field} ${operator} $${params.length}`;
    });

    // Add is_deleted check if needed and not already specified
    if (!includeDeleted && 
        !where.some(condition => condition.field === 'is_deleted')) {
      const logicalOp = whereClause ? 'AND' : 'WHERE';
      whereClause += ` ${logicalOp} (is_deleted IS NULL OR is_deleted = FALSE)`;
    }

    sql += whereClause;

    // Add GROUP BY if specified
    if (groupBy.length > 0) {
      sql += ` GROUP BY ${groupBy.join(', ')}`;
    }

    // Add HAVING if specified
    if (having) {
      sql += ` HAVING ${having}`;
    }

    // Add ORDER BY
    if (orderBy.length > 0) {
      sql += ' ORDER BY ' + orderBy.map(order => 
        `${order.field} ${order.direction || 'ASC'}`
      ).join(', ');
    }

    // Add pagination
    if (pagination.limit) {
      sql += ` LIMIT ${pagination.limit}`;
    }
    
    if (pagination.offset) {
      sql += ` OFFSET ${pagination.offset}`;
    }

    const result = await query(sql, params);
    return result.rows;
  } catch (error) {
    console.error(`Error in findMany for ${tableName}:`, error);
    throw error;
  }
}

/**
 * Find a single record from a table
 */
export async function findOne(
  tableName: string, 
  options: QueryOptions = {}
) {
  try {
    const results = await findMany(tableName, {
      ...options,
      pagination: { limit: 1, offset: 0 }
    });
    
    return results.length > 0 ? results[0] : null;
  } catch (error) {
    console.error(`Error in findOne for ${tableName}:`, error);
    throw error;
  }
}

/**
 * Count records in a table
 */
export async function count(
  tableName: string,
  options: Omit<QueryOptions, 'fields' | 'orderBy' | 'pagination'> = {}
) {
  try {
    const {
      where = [],
      includeDeleted = false,
      groupBy = [],
      having = '',
      joins = []
    } = options;

    // Build COUNT query
    let sql = `SELECT COUNT(*) FROM ${tableName}`;

    // Build JOIN clauses
    if (joins.length > 0) {
      joins.forEach(join => {
        const joinAlias = join.alias ? ` AS ${join.alias}` : '';
        sql += ` ${join.type} JOIN ${join.table}${joinAlias} ON ${join.on.leftField} = ${join.on.rightField}`;
      });
    }

    // Build WHERE clause
    const params: any[] = [];
    let whereClause = '';

    where.forEach((condition, index) => {
      const operator = condition.operator || '=';
      const logicalOp = index === 0 ? 'WHERE' : (condition.logicalOperator || 'AND');
      
      params.push(condition.value);
      whereClause += ` ${logicalOp} ${condition.field} ${operator} $${params.length}`;
    });

    // Add is_deleted check if needed
    if (!includeDeleted && 
        !where.some(condition => condition.field === 'is_deleted')) {
      const logicalOp = whereClause ? 'AND' : 'WHERE';
      whereClause += ` ${logicalOp} (is_deleted IS NULL OR is_deleted = FALSE)`;
    }

    sql += whereClause;

    // Add GROUP BY if specified
    if (groupBy.length > 0) {
      sql += ` GROUP BY ${groupBy.join(', ')}`;
    }

    // Add HAVING if specified
    if (having) {
      sql += ` HAVING ${having}`;
    }

    const result = await query(sql, params);
    return parseInt(result.rows[0].count, 10);
  } catch (error) {
    console.error(`Error in count for ${tableName}:`, error);
    throw error;
  }
}

/**
 * Insert a record into a table
 */
export async function create(
  tableName: string,
  data: InsertData,
  returning: string[] = ['*']
) {
  try {
    const fields = Object.keys(data);
    const values = Object.values(data);
    
    const placeholders = values.map((_, i) => `$${i + 1}`).join(', ');
    
    const sql = `
      INSERT INTO ${tableName} 
      (${fields.join(', ')}) 
      VALUES (${placeholders})
      RETURNING ${returning.join(', ')}
    `;
    
    const result = await query(sql, values);
    return result.rows[0];
  } catch (error) {
    console.error(`Error in create for ${tableName}:`, error);
    throw error;
  }
}

/**
 * Insert multiple records into a table
 */
export async function createMany(
  tableName: string,
  dataArray: InsertData[],
  returning: string[] = ['*']
) {
  // Start a transaction since we're doing multiple inserts
  const client = await pool.connect();
  
  try {
    await client.query('BEGIN');
    
    const results = [];
    
    for (const data of dataArray) {
      const fields = Object.keys(data);
      const values = Object.values(data);
      
      const placeholders = values.map((_, i) => `$${i + 1}`).join(', ');
      
      const sql = `
        INSERT INTO ${tableName} 
        (${fields.join(', ')}) 
        VALUES (${placeholders})
        RETURNING ${returning.join(', ')}
      `;
      
      const result = await client.query(sql, values);
      results.push(result.rows[0]);
    }
    
    await client.query('COMMIT');
    return results;
  } catch (error) {
    await client.query('ROLLBACK');
    console.error(`Error in createMany for ${tableName}:`, error);
    throw error;
  } finally {
    client.release();
  }
}

/**
 * Update records in a table
 */
export async function update(
  tableName: string,
  data: UpdateData,
  options: Omit<QueryOptions, 'fields' | 'orderBy' | 'pagination' | 'groupBy' | 'having'> = {},
  returning: string[] = ['*']
) {
  try {
    const { where = [], includeDeleted = false } = options;
    
    const fields = Object.keys(data);
    const values = Object.values(data);
    
    // Build SET clause
    const setClause = fields.map((field, index) => `${field} = $${index + 1}`).join(', ');
    
    // Build WHERE clause
    let whereClause = '';
    const whereParams: any[] = [];
    
    where.forEach((condition, index) => {
      const operator = condition.operator || '=';
      const logicalOp = index === 0 ? 'WHERE' : (condition.logicalOperator || 'AND');
      
      whereParams.push(condition.value);
      whereClause += ` ${logicalOp} ${condition.field} ${operator} $${values.length + whereParams.length}`;
    });
    
    // Add is_deleted check if needed
    if (!includeDeleted && 
        !where.some(condition => condition.field === 'is_deleted')) {
      const logicalOp = whereClause ? 'AND' : 'WHERE';
      whereClause += ` ${logicalOp} (is_deleted IS NULL OR is_deleted = FALSE)`;
    }
    
    const sql = `
      UPDATE ${tableName}
      SET ${setClause}
      ${whereClause}
      RETURNING ${returning.join(', ')}
    `;
    
    const result = await query(sql, [...values, ...whereParams]);
    return result.rows;
  } catch (error) {
    console.error(`Error in update for ${tableName}:`, error);
    throw error;
  }
}

/**
 * Soft delete records (set is_deleted = true)
 */
export async function softDelete(
  tableName: string,
  options: Omit<QueryOptions, 'fields' | 'orderBy' | 'pagination' | 'groupBy' | 'having'> = {},
  returning: string[] = ['*']
) {
  try {
    const { where = [] } = options;
    
    // Add updated_at if the table has it
    const data: Record<string, any> = {
      is_deleted: true
    };
    
    return await update(tableName, data, { where }, returning);
  } catch (error) {
    console.error(`Error in softDelete for ${tableName}:`, error);
    throw error;
  }
}

/**
 * Hard delete records from a table
 */
export async function hardDelete(
  tableName: string,
  options: Omit<QueryOptions, 'fields' | 'orderBy' | 'pagination' | 'groupBy' | 'having'> = {},
  returning: string[] = ['*']
) {
  try {
    const { where = [] } = options;
    
    // Build WHERE clause
    const params: any[] = [];
    let whereClause = '';
    
    where.forEach((condition, index) => {
      const operator = condition.operator || '=';
      const logicalOp = index === 0 ? 'WHERE' : (condition.logicalOperator || 'AND');
      
      params.push(condition.value);
      whereClause += ` ${logicalOp} ${condition.field} ${operator} $${params.length}`;
    });
    
    const sql = `
      DELETE FROM ${tableName}
      ${whereClause}
      RETURNING ${returning.join(', ')}
    `;
    
    const result = await query(sql, params);
    return result.rows;
  } catch (error) {
    console.error(`Error in hardDelete for ${tableName}:`, error);
    throw error;
  }
}

/**
 * Execute a raw SQL query
 */
export async function rawQuery(sql: string, params: any[] = []) {
  try {
    const result = await query(sql, params);
    return result.rows;
  } catch (error) {
    console.error('Error in rawQuery:', error);
    throw error;
  }
}

/**
 * Execute queries within a transaction
 */
export async function transaction<T>(callback: (client: any) => Promise<T>): Promise<T> {
  const client = await pool.connect();
  
  try {
    await client.query('BEGIN');
    const result = await callback(client);
    await client.query('COMMIT');
    return result;
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Error in transaction:', error);
    throw error;
  } finally {
    client.release();
  }
}

/**
 * Check if a table exists
 */
export async function tableExists(tableName: string): Promise<boolean> {
  try {
    const result = await query(`
      SELECT EXISTS (
        SELECT FROM information_schema.tables 
        WHERE table_schema = 'public' 
        AND table_name = $1
      )
    `, [tableName]);
    
    return result.rows[0].exists;
  } catch (error) {
    console.error(`Error checking if table ${tableName} exists:`, error);
    throw error;
  }
}

/**
 * Get the columns of a table
 */
export async function getTableColumns(tableName: string) {
  try {
    const result = await query(`
      SELECT column_name, data_type, is_nullable
      FROM information_schema.columns
      WHERE table_schema = 'public'
      AND table_name = $1
    `, [tableName]);
    
    return result.rows;
  } catch (error) {
    console.error(`Error getting columns for table ${tableName}:`, error);
    throw error;
  }
}
