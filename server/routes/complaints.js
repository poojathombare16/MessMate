const express = require('express');
const Complaint = require('../models/Complaint');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();

router.post('/', protect, async (req, res) => {
  try {
    const { title, description } = req.body;
    if (!title || !description) return res.status(400).json({ message: 'Title and description required' });
    res.status(201).json(await Complaint.create({ user: req.user._id, title, description }));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/me', protect, async (req, res) => {
  res.json(await Complaint.find({ user: req.user._id }).sort({ createdAt: -1 }));
});

router.get('/', protect, adminOnly, async (req, res) => {
  res.json(await Complaint.find().populate('user', 'name rollNumber roomNumber').sort({ createdAt: -1 }));
});

router.patch('/:id', protect, adminOnly, async (req, res) => {
  const { status } = req.body;
  if (!['pending', 'in-progress', 'resolved'].includes(status)) return res.status(400).json({ message: 'Bad status' });
  res.json(await Complaint.findByIdAndUpdate(req.params.id, { status }, { new: true }));
});

module.exports = router;
