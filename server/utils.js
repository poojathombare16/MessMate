const config = require('./config');

// Today's date as YYYY-MM-DD in Indian time
exports.todayStr = () =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date());

exports.monthStr = () => exports.todayStr().slice(0, 7);

exports.dayName = () =>
  new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Kolkata', weekday: 'long' }).format(new Date());

// Summarise attendance rows into counts and amount
exports.summarize = (rows) => {
  const counts = { breakfast: 0, lunch: 0, dinner: 0 };
  rows.forEach((r) => {
    ['breakfast', 'lunch', 'dinner'].forEach((m) => {
      if (r[m]) counts[m] += 1;
    });
  });
  const amount =
    counts.breakfast * config.rates.breakfast +
    counts.lunch * config.rates.lunch +
    counts.dinner * config.rates.dinner;
  return { counts, amount, days: rows.length };
};
