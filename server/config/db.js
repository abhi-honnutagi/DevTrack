import mongoose from 'mongoose';

/**
 * Establishes a MongoDB connection using Mongoose.
 * @param {string} uri - MongoDB connection URI.
 */
export async function connectDB(uri) {
  if (!uri) {
    throw new Error('MongoDB connection URI is missing. Set MONGODB_URI in your .env file.');
  }

  mongoose.set('strictQuery', true);

  const conn = await mongoose.connect(uri, {
    autoIndex: true
  });

  return conn;
}

export async function disconnectDB() {
  await mongoose.disconnect();
}
