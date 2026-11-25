const mongoose = require('mongoose');

const mealSchema = new mongoose.Schema(
  {
    day: { type: String, enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'], required: true },
    type: { type: String, enum: ['breakfast', 'lunch', 'dinner'], required: true },
    name: { type: String, required: true, trim: true },
    description: { type: String, default: '' }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Meal', mealSchema);
