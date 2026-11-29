import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import dns from 'dns';

// Fix for Windows / ISP DNS resolvers that fail to resolve SRV records (ECONNREFUSED querySrv)
try {
  dns.setServers(['8.8.8.8', '8.8.4.4']);
} catch {
  // Fall back to default system DNS if restricted
}

let mongodInstance = null;

export const connectDB = async () => {
  const uri = process.env.MONGO_URI || 'mongodb://localhost:27017/pranav_portfolio';
  
  try {
    // Attempt standard connection with 5s timeout
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 5000,
    });
    console.log(`[DB] Connected successfully to MongoDB at: ${uri}`);
  } catch (err) {
    console.warn(`[DB] Primary MongoDB connection failed (${err.message}).`);
    console.log('[DB] Launching embedded development MongoDB Memory Server fallback...');
    
    try {
      mongodInstance = await MongoMemoryServer.create({
        instance: {
          launchTimeout: 60000, // Allow 60 seconds on Windows for binary initialization / AV scans
        },
      });
      const memoryUri = mongodInstance.getUri();
      await mongoose.connect(memoryUri);
      console.log(`[DB] Connected to embedded MongoDB Memory Server at: ${memoryUri}`);
    } catch (memErr) {
      console.error('[DB] Failed to start embedded MongoDB:', memErr.message);
      throw memErr;
    }
  }
};

export const closeDB = async () => {
  await mongoose.disconnect();
  if (mongodInstance) {
    await mongodInstance.stop();
  }
};
