const express = require('express');
const Attendance = require('../models/Attendance');
const config = require('../config');
const { protect } = require('../middleware/auth');
const { monthStr, summarize } = require('../utils');

const router = express.Router();

router.get('/me', protect, async (req, res) => {
  const month = req.query.month || monthStr();
  const rows = await Attendance.find({ user: req.user._id, date: { $regex: `^${month}` } });
  res.json({ month, rates: config.rates, ...summarize(rows) });
});

module.exports = router;
