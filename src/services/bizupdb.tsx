import BizupMongoClient from './bizupMongo';

export let client: BizupMongoClient;

export const getBizupDB = async () => {
  client = BizupMongoClient.getInstance();
  await client.connect();
  const db = await client.getDB('bizup');
  return db;
};
