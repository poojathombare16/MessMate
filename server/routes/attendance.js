const express = require('express');
const Attendance = require('../models/Attendance');
const User = require('../models/User');
const { protect, adminOnly } = require('../middleware/auth');
const { todayStr, monthStr, summarize } = require('../utils');

const router = express.Router();

// Mark / update today's attendance for the logged-in student
router.post('/', protect, async (req, res) => {
  try {
    const { breakfast, lunch, dinner } = req.body;
    const doc = await Attendance.findOneAndUpdate(
      { user: req.user._id, date: todayStr() },
      { breakfast: !!breakfast, lunch: !!lunch, dinner: !!dinner },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
    res.json(doc);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Today's record for logged-in user
router.get('/today', protect, async (req, res) => {
  const doc = await Attendance.findOne({ user: req.user._id, date: todayStr() });
  res.json(doc || { breakfast: false, lunch: false, dinner: false, date: todayStr() });
});

// Monthly history for logged-in user
router.get('/me', protect, async (req, res) => {
  const month = req.query.month || monthStr();
  const rows = await Attendance.find({ user: req.user._id, date: { $regex: `^${month}` } }).sort({ date: -1 });
  res.json({ month, records: rows, summary: summarize(rows) });
});

// Admin: everyone's attendance for a date
router.get('/date/:date', protect, adminOnly, async (req, res) => {
  const students = await User.find({ role: 'student' }).select('name rollNumber roomNumber');
  const rows = await Attendance.find({ date: req.params.date });
  const map = {};
  rows.forEach((r) => (map[r.user.toString()] = r));
  res.json(
    students.map((s) => ({
      student: s,
      breakfast: !!map[s._id]?.breakfast,
      lunch: !!map[s._id]?.lunch,
      dinner: !!map[s._id]?.dinner
    }))
  );
});

module.exports = router;
