import mongoose from "mongoose";

let connectionPromise = null;

export async function connectToDatabase() {
  const uri = process.env.MONGODB_URI;

  if (!uri) {
    const error = new Error("MONGODB_URI is missing. Add it to BACKEND/.env.");
    error.status = 500;
    throw error;
  }

  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  if (!connectionPromise) {
    connectionPromise = mongoose.connect(uri, {
      serverSelectionTimeoutMS: 10000,
      autoIndex: true,
    });
  }

  try {
    await connectionPromise;
    console.log(`MongoDB connected: ${mongoose.connection.name}`);
    return mongoose.connection;
  } finally {
    connectionPromise = null;
  }
}

export async function disconnectFromDatabase() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
}

export async function checkDatabase() {
  if (mongoose.connection.readyState !== 1 || !mongoose.connection.db) {
    return false;
  }

  await mongoose.connection.db.admin().ping();
  return true;
}
