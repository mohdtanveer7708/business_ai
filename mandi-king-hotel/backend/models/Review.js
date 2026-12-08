const mongoose = require('mongoose');
const { createModel } = require('../config/modelFactory');

const reviewSchema = new mongoose.Schema(
  {
    customerName: { type: String, required: true, trim: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, required: true, trim: true },
    dishOrdered: { type: String, default: '', trim: true },
    isSample: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = createModel('Review', reviewSchema);
