import { MongoClient } from 'mongodb';
const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017';
const globalMongo = globalThis as typeof globalThis & { dentalMongo?: Promise<MongoClient> };
export async function database() {
  if (!globalMongo.dentalMongo) {
    globalMongo.dentalMongo = new MongoClient(uri,{serverSelectionTimeoutMS:4000}).connect().catch(error => {
      globalMongo.dentalMongo = undefined;
      throw error;
    });
  }
  return (await globalMongo.dentalMongo).db(process.env.MONGODB_DB || 'dental_clinic');
}
