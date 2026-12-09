// E-commerce — Category model
// A category groups products (Electronics, Clothing, Books...), so the
// category name is stored once and products reference it by ObjectId.
const mongoose = require('mongoose');

const categorySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },
  },
  { timestamps: true }
);

const Category = mongoose.model('Category', categorySchema);

module.exports = Category;
