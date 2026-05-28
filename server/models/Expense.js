const mongoose = require('mongoose');

const ExpenseSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  title: {
    type: String,
    required: true,
    trim: true
  },
  amount: {
    type: Number,
    required: true
  },
  category: {
    type: String,
    required: true,
    enum: ['Groceries', 'Dining Out', 'Utilities', 'Entertainment', 'Shopping', 'Travel', 'Health', 'Education', 'Salary', 'Investment', 'Other'],
    default: 'Other'
  },
  type: {
    type: String,
    enum: ['expense', 'income'],
    default: 'expense'
  },
  date: {
    type: Date,
    required: true,
    default: Date.now
  },
  description: {
    type: String,
    trim: true,
    default: ''
  }
}, {
  timestamps: true
});

module.exports = mongoose.models.Expense || mongoose.model('Expense', ExpenseSchema);
