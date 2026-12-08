const mongoose = require('mongoose');
const { createModel } = require('../config/modelFactory');

const MENU_CATEGORIES = [
  'Chicken Mandi',
  'Mutton Mandi',
  'Fish Mandi',
  'Biryani',
  'BBQ & Grilled Items',
  'Arabian Special Items',
  'Starters',
  'Beverages',
  'Desserts',
];

const menuItemSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    category: { type: String, required: true, enum: MENU_CATEGORIES },
    description: { type: String, required: true, trim: true },
    price: { type: Number, required: true, min: 0 },
    image: { type: String, default: '/images/hero-mandi.jpg' },
    badge: { type: String, default: '' },
    isAvailable: { type: Boolean, default: true },
    stockCount: { type: Number, default: 25, min: 0 },
    lowStockThreshold: { type: Number, default: 5, min: 0 },
    isSample: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = createModel('MenuItem', menuItemSchema);
module.exports.MENU_CATEGORIES = MENU_CATEGORIES;
