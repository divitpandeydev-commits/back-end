// MongoDB connection helper (Mongoose).
// The server works without a database — it only connects when
// MONGODB_URI is set, so `npm start` still works for the plain
// routes (/ , /api/jokes, ...) while you are learning.
// Set MONGODB_URI in .env (see .env.example) to connect, e.g. a
// local MongoDB or a MongoDB Atlas cluster.
const mongoose = require('mongoose');

async function connectDB() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.log('No MONGODB_URI set — running without a database connection.');
    return false;
  }
  await mongoose.connect(uri);
  console.log('Connected to MongoDB');
  return true;
}

module.exports = { connectDB };
