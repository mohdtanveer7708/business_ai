const express = require('express');
const upload = require('../middleware/upload');
const { requireAdmin } = require('../middleware/auth');

const router = express.Router();

router.post('/', requireAdmin, upload.single('image'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'Please choose an image file to upload.' });
  }
  return res.status(201).json({
    message: 'Image uploaded successfully.',
    imageUrl: `/uploads/${req.file.filename}`,
  });
});

module.exports = router;
