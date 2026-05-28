const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');

let isMongoConnected = false;

const connectDB = async () => {
  const mongoURI = process.env.MONGODB_URI;
  
  if (!mongoURI) {
    console.warn('\x1b[33m%s\x1b[0m', '⚠️  No MONGODB_URI found in environment variables.');
    console.log('\x1b[36m%s\x1b[0m', '⚡ Active: Local File-Based DB Engine Fallback Mode (Zero-Setup enabled).');
    isMongoConnected = false;
    ensureLocalDirectory();
    return false;
  }

  try {
    // Set a short timeout (3 seconds) to not block the server if local database is preferred or Mongo is unavailable
    await mongoose.connect(mongoURI, {
      serverSelectionTimeoutMS: 3000,
    });
    console.log('\x1b[32m%s\x1b[0m', '🚀 Connected to MongoDB Cloud Database successfully.');
    isMongoConnected = true;
    return true;
  } catch (error) {
    console.warn('\x1b[33m%s\x1b[0m', `⚠️  MongoDB connection failed: ${error.message}`);
    console.log('\x1b[36m%s\x1b[0m', '⚡ Active: Local File-Based DB Engine Fallback Mode (Zero-Setup active).');
    isMongoConnected = false;
    ensureLocalDirectory();
    return false;
  }
};

const ensureLocalDirectory = () => {
  const dir = path.join(__dirname, '../storage');
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
};

const checkConnection = () => isMongoConnected;

module.exports = { connectDB, checkConnection };
