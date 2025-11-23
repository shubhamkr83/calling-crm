import { MongoClient, ObjectId } from 'mongodb';
// import { env } from '../../env';

class BizupMongoClient {
  private static instance: BizupMongoClient;
  private client: MongoClient;
  private isConnected: boolean = false;

  private constructor() {
    const mongoUri = process.env.MONGO_BASE_URI;
    if (!mongoUri) {
      throw new Error('MONGO_BASE_URI environment variable is not defined');
    }

    // Add connection options with timeout and retry settings
    this.client = new MongoClient(mongoUri, {
      connectTimeoutMS: 10000, // 10 seconds
      serverSelectionTimeoutMS: 5000, // 5 seconds
      socketTimeoutMS: 45000, // 45 seconds
      maxPoolSize: 10,
      retryWrites: true,
      retryReads: true,
    });
  }

  public static getInstance(): BizupMongoClient {
    if (!BizupMongoClient.instance) {
      BizupMongoClient.instance = new BizupMongoClient();
    }
    return BizupMongoClient.instance;
  }

  public async connect() {
    if (this.isConnected) {
      return;
    }

    try {
      console.log('Attempting to connect to MongoDB...');
      await this.client.connect();
      this.isConnected = true;
      console.log('Successfully connected to MongoDB');
    } catch (error) {
      console.error('Failed to connect to MongoDB:', error);
      this.isConnected = false;
      throw new Error(
        `MongoDB connection failed: ${error instanceof Error ? error.message : 'Unknown error'}`
      );
    }
  }

  public async getDB(dbName: string) {
    if (!this.isConnected) {
      await this.connect();
    }
    return this.client.db(dbName);
  }

  public async close() {
    if (this.isConnected) {
      await this.client.close();
      this.isConnected = false;
    }
  }

  public async ping() {
    try {
      const db = await this.getDB('admin');
      await db.admin().ping();
      return true;
    } catch (error) {
      console.error('MongoDB ping failed:', error);
      return false;
    }
  }
}

export default BizupMongoClient;
