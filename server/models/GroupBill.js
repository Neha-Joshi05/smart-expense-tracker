const mongoose = require('mongoose');

const GroupExpenseSchema = new mongoose.Schema({
  description: { type: String, required: true, trim: true },
  amount: { type: Number, required: true },
  paidBy: { type: String, required: true }, // Name of the group member who paid
  splitBetween: [{ type: String, required: true }], // Array of group member names who share the cost
  date: { type: Date, default: Date.now }
});

const GroupBillSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  name: {
    type: String,
    required: true,
    trim: true
  },
  members: [{
    type: String, // Member names, e.g. ["Alex", "Sophia", "Marcus"]
    required: true
  }],
  expenses: [GroupExpenseSchema]
}, {
  timestamps: true
});

module.exports = mongoose.models.GroupBill || mongoose.model('GroupBill', GroupBillSchema);
