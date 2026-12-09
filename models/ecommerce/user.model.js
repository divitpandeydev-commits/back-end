// E-commerce — User model
// Schema = the blueprint (what fields, what type, what rules).
// Model = the tool built from that blueprint, used to talk to MongoDB.
// Notes use ES modules (import/export); this repo uses CommonJS
// (require/module.exports) to match index.js — the schemas are the same.
const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: true,
      unique: true, // unique creates a MongoDB index, not a normal validator
      lowercase: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
    },
    // Store a password HASH here, never a plain-text password.
    password: {
      type: String,
      required: true,
    },
  },
  { timestamps: true } // adds createdAt and updatedAt automatically
);

// Mongoose turns model name "User" into collection "users".
const User = mongoose.model('User', userSchema);

module.exports = User;
