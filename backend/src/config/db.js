import dns from 'node:dns';
import mongoose from 'mongoose';

// Ensure SRV lookups for mongodb+srv:// work even if local DNS blocks SRV queries
dns.setServers(['8.8.8.8', '1.1.1.1']);

/**
 * Connects to MongoDB using the MONGODB_URI environment variable.
 */
export async function connectDB(dbName = process.env.MONGODB_DB_NAME || 'vendor_expense_tracker') {
  const uri = process.env.MONGODB_URI;
  if (!uri || uri === 'your_mongodb_connection_string_here') {
    throw new Error(
      'MONGODB_URI is not configured. Please set your MongoDB URL in backend/.env'
    );
  }

  const conn = await mongoose.connect(uri, {
    dbName,
  });
  console.log(`MongoDB connected: ${conn.connection.host}`);
  return conn;
}
