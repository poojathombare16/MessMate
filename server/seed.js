// Run: npm run seed   -> creates demo admin, demo student and a weekly menu
require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const Meal = require('./models/Meal');

const menu = {
  Monday: ['Poha & Tea', 'Dal, Rice, Roti, Aloo Sabzi', 'Paneer Masala, Roti, Jeera Rice'],
  Tuesday: ['Upma & Coffee', 'Rajma, Rice, Roti, Salad', 'Mix Veg, Roti, Dal Fry'],
  Wednesday: ['Idli Sambar', 'Chole, Rice, Roti, Curd', 'Veg Pulao & Raita'],
  Thursday: ['Aloo Paratha & Curd', 'Dal Tadka, Rice, Bhindi', 'Egg Curry / Paneer, Roti'],
  Friday: ['Masala Dosa', 'Kadhi Pakoda, Rice, Roti', 'Veg Biryani & Raita'],
  Saturday: ['Sabudana Khichdi', 'Dal, Rice, Roti, Cabbage', 'Pav Bhaji'],
  Sunday: ['Puri Bhaji', 'Special Thali & Sweet', 'Khichdi, Papad, Kadhi']
};

(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  if (!(await User.findOne({ email: 'admin@mess.com' }))) {
    await User.create({ name: 'Mess Admin', email: 'admin@mess.com', password: 'admin123', role: 'admin' });
  }
  if (!(await User.findOne({ email: 'student@mess.com' }))) {
    await User.create({
      name: 'Demo Student', email: 'student@mess.com', password: 'student123',
      role: 'student', rollNumber: 'E&TC-101', roomNumber: 'A-12', phone: '9876543210', gender: 'female'
    });
  }
  if ((await Meal.countDocuments()) === 0) {
    const docs = [];
    Object.entries(menu).forEach(([day, [b, l, d]]) => {
      docs.push({ day, type: 'breakfast', name: b }, { day, type: 'lunch', name: l }, { day, type: 'dinner', name: d });
    });
    await Meal.insertMany(docs);
  }
  console.log('Seeded. Admin: admin@mess.com / admin123 | Student: student@mess.com / student123');
  process.exit(0);
})();
