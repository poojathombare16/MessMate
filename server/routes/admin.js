const express = require('express');
const User = require('../models/User');
const Attendance = require('../models/Attendance');
const Complaint = require('../models/Complaint');
const Meal = require('../models/Meal');
const config = require('../config');
const { protect, adminOnly } = require('../middleware/auth');
const { todayStr, monthStr, summarize } = require('../utils');

const router = express.Router();

// Public mess info (no login needed)
router.get('/info', (req, res) => res.json(config));

router.use(protect, adminOnly);

router.get('/stats', async (req, res) => {
  const today = todayStr();
  const totalStudents = await User.countDocuments({ role: 'student' });
  const todayRows = await Attendance.find({ date: today });
  const pendingComplaints = await Complaint.countDocuments({ status: { $ne: 'resolved' } });
  const resolvedComplaints = await Complaint.countDocuments({ status: 'resolved' });
  const monthRows = await Attendance.find({ date: { $regex: `^${monthStr()}` } });
  const monthly = summarize(monthRows);
  res.json({
    totalStudents,
    today: {
      breakfast: todayRows.filter((r) => r.breakfast).length,
      lunch: todayRows.filter((r) => r.lunch).length,
      dinner: todayRows.filter((r) => r.dinner).length
    },
    pendingComplaints,
    resolvedComplaints,
    monthlyRevenue: monthly.amount,
    totalMeals: await Meal.countDocuments()
  });
});

router.get('/students', async (req, res) => {
  res.json(await User.find({ role: 'student' }).select('-password').sort({ createdAt: -1 }));
});

router.post('/students', async (req, res) => {
  try {
    const { name, email, password, rollNumber, roomNumber, phone, gender } = req.body;
    if (await User.findOne({ email: (email || '').toLowerCase() })) return res.status(400).json({ message: 'Email already exists' });
    const u = await User.create({ name, email, password: password || 'student123', rollNumber, roomNumber, phone, gender, role: 'student' });
    res.status(201).json({ ...u.toObject(), password: undefined });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.delete('/students/:id', async (req, res) => {
  await User.findOneAndDelete({ _id: req.params.id, role: 'student' });
  await Attendance.deleteMany({ user: req.params.id });
  await Complaint.deleteMany({ user: req.params.id });
  res.json({ message: 'Deleted' });
});

// Bills for all students for a month
router.get('/bills', async (req, res) => {
  const month = req.query.month || monthStr();
  const students = await User.find({ role: 'student' }).select('name rollNumber roomNumber');
  const rows = await Attendance.find({ date: { $regex: `^${month}` } });
  const byUser = {};
  rows.forEach((r) => (byUser[r.user.toString()] = [...(byUser[r.user.toString()] || []), r]));
  const bills = students.map((s) => ({ student: s, ...summarize(byUser[s._id.toString()] || []) }));
  res.json({ month, rates: config.rates, bills, total: bills.reduce((a, b) => a + b.amount, 0) });
});

module.exports = router;
