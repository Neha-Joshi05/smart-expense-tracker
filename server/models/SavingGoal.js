const mongoose = require('mongoose');

const SavingGoalSchema = new mongoose.Schema({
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
  targetAmount: {
    type: Number,
    required: true
  },
  currentAmount: {
    type: Number,
    required: true,
    default: 0
  },
  desiredDate: {
    type: Date,
    required: true
  },
  category: {
    type: String,
    default: 'Savings'
  }
}, {
  timestamps: true
});

module.exports = mongoose.models.SavingGoal || mongoose.model('SavingGoal', SavingGoalSchema);
