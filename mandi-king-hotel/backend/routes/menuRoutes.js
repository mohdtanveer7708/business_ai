const express = require('express');
const MenuItem = require('../models/MenuItem');
const { requireAdmin } = require('../middleware/auth');

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const { category, search, includeUnavailable } = req.query;
    const filter = {};
    if (category && category !== 'All') {
      filter.category = category;
    }
    if (!includeUnavailable) {
      filter.isAvailable = true;
    }
    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [{ name: regex }, { description: regex }, { category: regex }];
    }

    const items = await MenuItem.find(filter).sort({ createdAt: 1 });
    return res.json({
      items,
      categories: MenuItem.MENU_CATEGORIES,
    });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to load menu items.' });
  }
});

router.post('/', requireAdmin, async (req, res) => {
  try {
    const {
      name,
      category,
      description,
      price,
      image,
      badge,
      isAvailable,
      stockCount,
      lowStockThreshold,
    } = req.body || {};

    if (!name || !category || !description || price === undefined) {
      return res.status(400).json({ error: 'Name, category, description, and price are required.' });
    }

    const item = await MenuItem.create({
      name: String(name).trim(),
      category,
      description: String(description).trim(),
      price: Number(price),
      image: image || '/images/hero-mandi.jpg',
      badge: badge || '',
      isAvailable: isAvailable !== undefined ? Boolean(isAvailable) : true,
      stockCount: stockCount !== undefined ? Number(stockCount) : 25,
      lowStockThreshold: lowStockThreshold !== undefined ? Number(lowStockThreshold) : 5,
      isSample: false,
    });

    const io = req.app.get('io');
    if (io) {
      io.emit('menu:created', item);
      io.emit('dashboard:refresh', { type: 'menu:created', itemId: item._id });
    }

    return res.status(201).json({ message: 'Menu item created.', item });
  } catch (err) {
    return res.status(400).json({ error: err.message || 'Could not create menu item.' });
  }
});

router.put('/:id', requireAdmin, async (req, res) => {
  try {
    const updates = { ...req.body, isSample: false };
    if (updates.price !== undefined) updates.price = Number(updates.price);
    if (updates.stockCount !== undefined) updates.stockCount = Math.max(0, Number(updates.stockCount));
    if (updates.lowStockThreshold !== undefined) {
      updates.lowStockThreshold = Math.max(0, Number(updates.lowStockThreshold));
    }

    const item = await MenuItem.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });
    if (!item) {
      return res.status(404).json({ error: 'Menu item not found.' });
    }

    const io = req.app.get('io');
    if (io) {
      io.emit('menu:updated', item);
      const stock = item.stockCount !== undefined ? Number(item.stockCount) : 25;
      const threshold = item.lowStockThreshold !== undefined ? Number(item.lowStockThreshold) : 5;
      if (!item.isAvailable || stock <= threshold) {
        io.emit('inventory:alert', [{ _id: item._id, name: item.name, stockCount: stock }]);
      }
      io.emit('dashboard:refresh', { type: 'menu:updated', itemId: item._id });
    }

    return res.json({ message: 'Menu item updated.', item });
  } catch (err) {
    return res.status(400).json({ error: err.message || 'Could not update menu item.' });
  }
});

router.delete('/:id', requireAdmin, async (req, res) => {
  try {
    const item = await MenuItem.findByIdAndDelete(req.params.id);
    if (!item) {
      return res.status(404).json({ error: 'Menu item not found.' });
    }

    const io = req.app.get('io');
    if (io) {
      io.emit('menu:deleted', { id: req.params.id });
      io.emit('dashboard:refresh', { type: 'menu:deleted', itemId: req.params.id });
    }

    return res.json({ message: 'Menu item deleted.' });
  } catch (err) {
    return res.status(400).json({ error: 'Could not delete menu item.' });
  }
});

module.exports = router;
