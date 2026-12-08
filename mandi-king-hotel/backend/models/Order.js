const mongoose = require('mongoose');
const { createModel } = require('../config/modelFactory');

const orderItemSchema = new mongoose.Schema(
  {
    menuItemId: { type: mongoose.Schema.Types.ObjectId, ref: 'MenuItem' },
    name: { type: String, required: true },
    price: { type: Number, required: true },
    quantity: { type: Number, required: true, min: 1 },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    customerName: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    address: { type: String, required: true, trim: true },
    notes: { type: String, default: '', trim: true },
    items: { type: [orderItemSchema], required: true },
    totalAmount: { type: Number, required: true, min: 0 },
    orderType: {
      type: String,
      enum: ['Delivery', 'Dine-In', 'Takeaway'],
      default: 'Delivery',
    },
    paymentMethod: {
      type: String,
      enum: ['WhatsApp COD', 'Cash', 'UPI', 'Card'],
      default: 'WhatsApp COD',
    },
    paymentStatus: {
      type: String,
      enum: ['Pending', 'Paid', 'Refunded'],
      default: 'Pending',
    },
    status: {
      type: String,
      enum: ['Pending', 'Preparing', 'Out for Delivery', 'Delivered', 'Cancelled'],
      default: 'Pending',
    },
    whatsappInitiated: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = createModel('Order', orderSchema);
