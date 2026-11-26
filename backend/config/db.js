import mongoose from 'mongoose';

/**
 * Connect to MongoDB Atlas using Mongoose.
 * Fails fast if MONGO_URI is missing or the initial connection fails.
 */
const connectDB = async () => {
  const mongoUri = process.env.MONGO_URI;

  if (!mongoUri) {
    throw new Error('MONGO_URI environment variable is not defined');
  }

  const conn = await mongoose.connect(mongoUri, {
    serverSelectionTimeoutMS: 10000,
  });

  console.log(`MongoDB connected: ${conn.connection.host}`);
  return conn;
};

export default connectDB;
