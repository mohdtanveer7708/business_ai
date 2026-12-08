const express = require('express');
const Order = require('../models/Order');
const MenuItem = require('../models/MenuItem');
const { requireAdmin } = require('../middleware/auth');

const router = express.Router();

// Public customer order placement (logged before redirecting to WhatsApp) + admin POS billing
router.post('/', async (req, res) => {
  try {
    const {
      customerName,
      phone,
      address,
      notes,
      items,
      totalAmount,
      orderType,
      paymentMethod,
      paymentStatus,
    } = req.body || {};

    if (!customerName || !phone || !address) {
      return res
        .status(400)
        .json({ error: 'Customer name, phone number, and delivery address are required.' });
    }
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: 'Your cart is empty.' });
    }

    const computedTotal = items.reduce(
      (sum, it) => sum + Number(it.price || 0) * Number(it.quantity || 1),
      0
    );

    const order = await Order.create({
      customerName: String(customerName).trim(),
      phone: String(phone).trim(),
      address: String(address).trim(),
      notes: String(notes || '').trim(),
      items: items.map((it) => ({
        menuItemId: it.menuItemId || undefined,
        name: it.name,
        price: Number(it.price),
        quantity: Number(it.quantity),
      })),
      totalAmount: totalAmount !== undefined ? Number(totalAmount) : computedTotal,
      orderType: orderType || 'Delivery',
      paymentMethod: paymentMethod || 'WhatsApp COD',
      paymentStatus: paymentStatus || 'Pending',
      status: 'Pending',
      whatsappInitiated: true,
    });

    // Decrement stockCount on ordered menu items & emit inventory alerts if low
    const io = req.app.get('io');
    const lowStockAlerts = [];
    for (const it of items) {
      if (!it.menuItemId) continue;
      try {
        const menuDoc = await MenuItem.findById(it.menuItemId);
        if (menuDoc) {
          const currentStock =
            menuDoc.stockCount !== undefined ? Number(menuDoc.stockCount) : 25;
          const nextStock = Math.max(0, currentStock - Number(it.quantity || 1));
          const threshold =
            menuDoc.lowStockThreshold !== undefined ? Number(menuDoc.lowStockThreshold) : 5;
          const updatedDish = await MenuItem.findByIdAndUpdate(
            it.menuItemId,
            {
              stockCount: nextStock,
              ...(nextStock === 0 ? { isAvailable: false } : {}),
            },
            { new: true }
          );
          if (updatedDish && nextStock <= threshold) {
            lowStockAlerts.push({
              _id: updatedDish._id,
              name: updatedDish.name,
              stockCount: nextStock,
            });
          }
        }
      } catch {
        // Non-fatal stock decrement error
      }
    }

    if (io) {
      io.emit('order:created', order);
      if (order.paymentStatus === 'Paid') {
        io.emit('payment:completed', order);
      }
      if (lowStockAlerts.length > 0) {
        io.emit('inventory:alert', lowStockAlerts);
      }
      io.emit('dashboard:refresh', { type: 'order:created', orderId: order._id });
    }

    return res.status(201).json({ message: 'Order recorded.', order });
  } catch (err) {
    return res.status(400).json({ error: err.message || 'Could not record order.' });
  }
});

// Admin: view all customer orders
router.get('/', requireAdmin, async (req, res) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 });
    return res.json({ orders });
  } catch {
    return res.status(500).json({ error: 'Failed to load orders.' });
  }
});

// Admin: update order status or payment status
router.put('/:id', requireAdmin, async (req, res) => {
  try {
    const { status, paymentStatus, paymentMethod } = req.body || {};
    const updates = {};
    if (status) updates.status = status;
    if (paymentStatus) updates.paymentStatus = paymentStatus;
    if (paymentMethod) updates.paymentMethod = paymentMethod;

    // Automatically mark Delivered orders as Paid unless explicitly Refunded
    if (status === 'Delivered' && !paymentStatus) {
      updates.paymentStatus = 'Paid';
    }

    const order = await Order.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });
    if (!order) {
      return res.status(404).json({ error: 'Order not found.' });
    }

    const io = req.app.get('io');
    if (io) {
      io.emit('order:updated', order);
      if (updates.paymentStatus === 'Paid') {
        io.emit('payment:completed', order);
      }
      io.emit('dashboard:refresh', { type: 'order:updated', orderId: order._id });
    }

    return res.json({ message: 'Order updated.', order });
  } catch (err) {
    return res.status(400).json({ error: err.message || 'Could not update order.' });
  }
});

module.exports = router;
