const mongoose = require('mongoose');

const BudgetSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  category: {
    type: String,
    required: true,
    enum: ['Total', 'Groceries', 'Dining Out', 'Utilities', 'Entertainment', 'Shopping', 'Travel', 'Health', 'Education', 'Other']
  },
  limit: {
    type: Number,
    required: true
  },
  month: {
    type: String, // format YYYY-MM e.g. "2026-05"
    required: true
  }
}, {
  timestamps: true
});

module.exports = mongoose.models.Budget || mongoose.model('Budget', BudgetSchema);
