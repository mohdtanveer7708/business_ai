const express = require('express');
const SpecialOffer = require('../models/SpecialOffer');
const { requireAdmin } = require('../middleware/auth');

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const filter = req.query.all === 'true' ? {} : { isActive: true };
    const offers = await SpecialOffer.find(filter).sort({ createdAt: -1 });
    return res.json({ offers });
  } catch {
    return res.status(500).json({ error: 'Failed to load special offers.' });
  }
});

router.post('/', requireAdmin, async (req, res) => {
  try {
    const { title, offerType, description, discountText, promoCode, priceText, isActive } =
      req.body || {};
    if (!title || !offerType || !description || !discountText) {
      return res
        .status(400)
        .json({ error: 'Title, offer type, description, and discount badge text are required.' });
    }
    const offer = await SpecialOffer.create({
      title,
      offerType,
      description,
      discountText,
      promoCode: promoCode || '',
      priceText: priceText || '',
      isActive: isActive !== undefined ? Boolean(isActive) : true,
      isSample: false,
    });

    const io = req.app.get('io');
    if (io) io.emit('dashboard:refresh', { type: 'offer:created', offerId: offer._id });

    return res.status(201).json({ message: 'Special offer created.', offer });
  } catch (err) {
    return res.status(400).json({ error: err.message || 'Could not create offer.' });
  }
});

router.put('/:id', requireAdmin, async (req, res) => {
  try {
    const offer = await SpecialOffer.findByIdAndUpdate(
      req.params.id,
      { ...req.body, isSample: false },
      { new: true, runValidators: true }
    );
    if (!offer) {
      return res.status(404).json({ error: 'Offer not found.' });
    }

    const io = req.app.get('io');
    if (io) io.emit('dashboard:refresh', { type: 'offer:updated', offerId: offer._id });

    return res.json({ message: 'Offer updated.', offer });
  } catch (err) {
    return res.status(400).json({ error: err.message || 'Could not update offer.' });
  }
});

router.delete('/:id', requireAdmin, async (req, res) => {
  try {
    const offer = await SpecialOffer.findByIdAndDelete(req.params.id);
    if (!offer) {
      return res.status(404).json({ error: 'Offer not found.' });
    }

    const io = req.app.get('io');
    if (io) io.emit('dashboard:refresh', { type: 'offer:deleted', offerId: req.params.id });

    return res.json({ message: 'Offer deleted.' });
  } catch {
    return res.status(400).json({ error: 'Could not delete offer.' });
  }
});

module.exports = router;
