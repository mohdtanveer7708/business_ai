const mongoose = require('mongoose');
const { createModel } = require('../config/modelFactory');

const specialOfferSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    offerType: {
      type: String,
      required: true,
      enum: ["Today's Special", 'Family Combo', 'Weekend Deal', 'Discount Banner'],
    },
    description: { type: String, required: true, trim: true },
    discountText: { type: String, required: true, trim: true },
    promoCode: { type: String, default: '', trim: true },
    priceText: { type: String, default: '', trim: true },
    isActive: { type: Boolean, default: true },
    isSample: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = createModel('SpecialOffer', specialOfferSchema);
