const dbService = require('../models/dbService');

const getGoals = async (req, res) => {
  try {
    const goals = await dbService.SavingGoal.find({ userId: req.user.id });
    res.json(goals);
  } catch (error) {
    console.error('Error fetching saving goals:', error);
    res.status(500).json({ message: 'Server error retrieving saving goals.' });
  }
};

const createGoal = async (req, res) => {
  try {
    const { title, targetAmount, currentAmount, desiredDate, category } = req.body;

    if (!title || !targetAmount || !desiredDate) {
      return res.status(400).json({ message: 'Please enter goal title, target amount, and desired target date.' });
    }

    const goal = await dbService.SavingGoal.create({
      userId: req.user.id,
      title,
      targetAmount: Number(targetAmount),
      currentAmount: Number(currentAmount || 0),
      desiredDate,
      category: category || 'Savings'
    });

    res.status(201).json(goal);
  } catch (error) {
    console.error('Error creating saving goal:', error);
    res.status(500).json({ message: 'Server error creating saving goal.' });
  }
};

const updateGoal = async (req, res) => {
  try {
    const { title, targetAmount, currentAmount, desiredDate, category } = req.body;

    const goal = await dbService.SavingGoal.findById(req.params.id);
    if (!goal) {
      return res.status(404).json({ message: 'Saving goal not found.' });
    }

    if (goal.userId.toString() !== req.user.id) {
      return res.status(401).json({ message: 'Unauthorized action.' });
    }

    const updated = await dbService.SavingGoal.findByIdAndUpdate(
      req.params.id,
      {
        title: title || goal.title,
        targetAmount: targetAmount !== undefined ? Number(targetAmount) : goal.targetAmount,
        currentAmount: currentAmount !== undefined ? Number(currentAmount) : goal.currentAmount,
        desiredDate: desiredDate || goal.desiredDate,
        category: category || goal.category
      },
      { new: true }
    );

    res.json(updated);
  } catch (error) {
    console.error('Error updating saving goal:', error);
    res.status(500).json({ message: 'Server error updating saving goal.' });
  }
};

const deleteGoal = async (req, res) => {
  try {
    const goal = await dbService.SavingGoal.findById(req.params.id);
    if (!goal) {
      return res.status(404).json({ message: 'Saving goal not found.' });
    }

    if (goal.userId.toString() !== req.user.id) {
      return res.status(401).json({ message: 'Unauthorized action.' });
    }

    await dbService.SavingGoal.findByIdAndDelete(req.params.id);
    res.json({ message: 'Saving goal deleted successfully.' });
  } catch (error) {
    console.error('Error deleting saving goal:', error);
    res.status(500).json({ message: 'Server error deleting saving goal.' });
  }
};

module.exports = {
  getGoals,
  createGoal,
  updateGoal,
  deleteGoal
};
