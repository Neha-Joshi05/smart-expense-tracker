const dbService = require('../models/dbService');

const getBudgets = async (req, res) => {
  try {
    const { month } = req.query; // format YYYY-MM
    const query = { userId: req.user.id };
    
    if (month) {
      query.month = month;
    }

    const budgets = await dbService.Budget.find(query);
    res.json(budgets);
  } catch (error) {
    console.error('Error getting budgets:', error);
    res.status(500).json({ message: 'Server error retrieving budgets.' });
  }
};

const setBudget = async (req, res) => {
  try {
    const { category, limit, month } = req.body;

    if (!category || limit === undefined || !month) {
      return res.status(400).json({ message: 'Please provide category, budget limit, and month (YYYY-MM).' });
    }

    // Check if budget already exists for this category/month
    const existing = await dbService.Budget.findOne({
      userId: req.user.id,
      category,
      month
    });

    if (existing) {
      // Update
      const updated = await dbService.Budget.findByIdAndUpdate(
        existing._id,
        { limit: Number(limit) },
        { new: true }
      );
      return res.json(updated);
    } else {
      // Create new
      const created = await dbService.Budget.create({
        userId: req.user.id,
        category,
        limit: Number(limit),
        month
      });
      return res.status(201).json(created);
    }
  } catch (error) {
    console.error('Error setting budget:', error);
    res.status(500).json({ message: 'Server error saving budget limit.' });
  }
};

module.exports = { getBudgets, setBudget };
