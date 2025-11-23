import { Redis } from 'ioredis';

interface RedisConfig {
  host: string;
  port: number;
  password?: string;
  enabled: boolean;
  isCluster: boolean;
}

// how to use
// import redisService from '@/lib/redis';
// if (!redisService.isConnected()) {
//   console.log('Redis is not connected');
//   return;
// } // to check if redis is connected

//    await redisService.get('game:leaderboard');
//    await redisService.zrange('game:leaderboard', 0, -1, 'WITHSCORES');

class RedisService {
  private client: Redis | null = null;
  private config: RedisConfig;
  private connectionPromise: Promise<void> | null = null;

  constructor() {
    this.config = {
      host: process.env.REDIS_HOST || 'localhost',
      port: parseInt(process.env.REDIS_PORT || '6379'),
      password: process.env.REDIS_CLUSTER_PASSWORD || undefined,
      enabled: process.env.REDIS_ENABLE === 'true',
      isCluster: process.env.IS_REDIS_CLUSTER === 'true',
    };

    if (this.config.enabled) {
      // Start connection in background but don't await it
      this.connect().catch((error) => {
        console.error('Initial Redis connection failed:', error);
      });
    }
  }

  private async connect(): Promise<void> {
    if (this.connectionPromise) {
      return this.connectionPromise;
    }

    this.connectionPromise = this._establishConnection();
    return this.connectionPromise;
  }

  private async _establishConnection(): Promise<void> {
    try {
      if (this.config.isCluster) {
        // Handle cluster configuration if needed in the future
        console.warn('Redis cluster mode not implemented yet');
        return;
      }

      // Create Redis client for standalone instance
      this.client = new Redis({
        host: this.config.host,
        port: this.config.port,
        password: this.config.password || undefined,
        maxRetriesPerRequest: 5,
        lazyConnect: true,
        keepAlive: 30000,
        connectTimeout: 15000,
        commandTimeout: 7500,
      });

      // Event listeners
      this.client.on('connect', () => {
        console.log('✅ Redis connected successfully');
      });

      this.client.on('ready', () => {
        console.log('✅ Redis is ready to accept commands');
      });

      this.client.on('error', (error: Error) => {
        console.error('❌ Redis connection error:', error);
      });

      this.client.on('close', () => {
        console.log('🔌 Redis connection closed');
      });

      this.client.on('reconnecting', () => {
        console.log('🔄 Redis reconnecting...');
      });

      // Test the connection
      await this.client.connect();
      await this.client.ping();
      console.log('🏓 Redis ping successful');
    } catch (error: unknown) {
      console.error('❌ Failed to connect to Redis:', error);
      this.client = null;
      this.connectionPromise = null;
      throw error;
    }
  }

  public getClient(): Redis | null {
    return this.client;
  }

  public isConnected(): boolean {
    return this.client !== null && this.client.status === 'ready';
  }

  public async waitForConnection(): Promise<void> {
    if (!this.config.enabled) {
      throw new Error('Redis is not enabled');
    }

    if (this.isConnected()) {
      return;
    }

    if (!this.connectionPromise) {
      this.connectionPromise = this._establishConnection();
    }

    await this.connectionPromise;
  }

  private async ensureConnected(): Promise<void> {
    if (!this.config.enabled) {
      throw new Error('Redis is not enabled');
    }

    if (this.isConnected()) {
      return;
    }

    await this.waitForConnection();

    if (!this.isConnected()) {
      throw new Error('Failed to establish Redis connection');
    }
  }

  public async disconnect(): Promise<void> {
    if (this.client) {
      await this.client.quit();
      this.client = null;
      console.log('🔌 Redis disconnected');
    }
  }

  // Utility methods for common operations
  public async get(key: string): Promise<string | null> {
    await this.ensureConnected();
    return this.client!.get(key);
  }

  //   public async set(key: string, value: string, ttl?: number): Promise<'OK'> {
  //     if (!this.isConnected()) {
  //       throw new Error('Redis is not connected');
  //     }
  //     if (ttl) {
  //       return this.client!.setex(key, ttl, value);
  //     }
  //     return this.client!.set(key, value);
  //   }

  //   public async del(key: string): Promise<number> {
  //     if (!this.isConnected()) {
  //       throw new Error('Redis is not connected');
  //     }
  //     return this.client!.del(key);
  //   }

  public async exists(key: string): Promise<number> {
    await this.ensureConnected();
    return this.client!.exists(key);
  }

  public async expire(key: string, seconds: number): Promise<number> {
    await this.ensureConnected();
    return this.client!.expire(key, seconds);
  }

  public async hget(key: string, field: string): Promise<string | null> {
    await this.ensureConnected();
    return this.client!.hget(key, field);
  }

  //   public async hset(
  //     key: string,
  //     field: string,
  //     value: string
  //   ): Promise<number> {
  //     if (!this.isConnected()) {
  //       throw new Error('Redis is not connected');
  //     }
  //     return this.client!.hset(key, field, value);
  //   }

  public async hgetall(key: string): Promise<Record<string, string>> {
    await this.ensureConnected();
    return this.client!.hgetall(key);
  }

  // Sorted Set operations
  public async zrange(
    key: string,
    start: number,
    stop: number,
    withScores?: boolean
  ): Promise<string[]> {
    await this.ensureConnected();
    if (withScores) {
      return this.client!.zrange(key, start, stop, 'WITHSCORES');
    }
    return this.client!.zrange(key, start, stop);
  }

  public async zrangebyscore(
    key: string,
    min: string | number,
    max: string | number,
    withScores?: boolean
  ): Promise<string[]> {
    await this.ensureConnected();
    if (withScores) {
      return this.client!.zrangebyscore(key, min, max, 'WITHSCORES');
    }
    return this.client!.zrangebyscore(key, min, max);
  }

  public async zrevrange(
    key: string,
    start: number,
    stop: number,
    withScores?: boolean
  ): Promise<string[]> {
    if (!this.isConnected()) {
      throw new Error('Redis is not connected');
    }
    if (withScores) {
      return this.client!.zrevrange(key, start, stop, 'WITHSCORES');
    }
    return this.client!.zrevrange(key, start, stop);
  }

  //   public async zadd(key: string, score: number, member: string): Promise<number> {
  //     if (!this.isConnected()) {
  //       throw new Error('Redis is not connected');
  //     }
  //     return this.client!.zadd(key, score, member);
  //   }

  //   public async zrem(key: string, member: string): Promise<number> {
  //     if (!this.isConnected()) {
  //       throw new Error('Redis is not connected');
  //     }
  //     return this.client!.zrem(key, member);
  //   }

  public async zcard(key: string): Promise<number> {
    if (!this.isConnected()) {
      throw new Error('Redis is not connected');
    }
    return this.client!.zcard(key);
  }

  public async zscore(key: string, member: string): Promise<string | null> {
    if (!this.isConnected()) {
      throw new Error('Redis is not connected');
    }
    return this.client!.zscore(key, member);
  }
  public async zincrby(
    key: string,
    increment: number,
    member: string
  ): Promise<string> {
    if (!this.isConnected()) {
      throw new Error('Redis is not connected');
    }
    return this.client!.zincrby(key, increment, member);
  }
}

// Create and export singleton instance
const redisService = new RedisService();

export { redisService, RedisService };
export default redisService;
