const express = require('express');
const Meal = require('../models/Meal');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();

router.get('/', protect, async (req, res) => {
  res.json(await Meal.find().sort({ createdAt: 1 }));
});

router.post('/', protect, adminOnly, async (req, res) => {
  try {
    const { day, type, name, description } = req.body;
    res.status(201).json(await Meal.create({ day, type, name, description }));
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.delete('/:id', protect, adminOnly, async (req, res) => {
  await Meal.findByIdAndDelete(req.params.id);
  res.json({ message: 'Deleted' });
});

module.exports = router;
