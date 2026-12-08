const express = require('express');
const Review = require('../models/Review');

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const reviews = await Review.find().sort({ createdAt: -1 });
    return res.json({ reviews });
  } catch {
    return res.status(500).json({ error: 'Failed to load reviews.' });
  }
});

router.post('/', async (req, res) => {
  try {
    const { customerName, rating, comment, dishOrdered } = req.body || {};
    if (!customerName || !comment) {
      return res.status(400).json({ error: 'Name and feedback comment are required.' });
    }
    const review = await Review.create({
      customerName: String(customerName).trim(),
      rating: Math.min(5, Math.max(1, Number(rating || 5))),
      comment: String(comment).trim(),
      dishOrdered: String(dishOrdered || '').trim(),
      isSample: false,
    });

    const io = req.app.get('io');
    if (io) {
      io.emit('review:created', review);
      io.emit('dashboard:refresh', { type: 'review:created', reviewId: review._id });
    }

    return res.status(201).json({ message: 'Thank you for your review!', review });
  } catch (err) {
    return res.status(400).json({ error: err.message || 'Could not save review.' });
  }
});

module.exports = router;
