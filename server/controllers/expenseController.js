const dbService = require('../models/dbService');

const getExpenses = async (req, res) => {
  try {
    const expenses = await dbService.Expense.find({ userId: req.user.id });
    res.json(expenses);
  } catch (error) {
    console.error('Error fetching expenses:', error);
    res.status(500).json({ message: 'Server error retrieving transactions.' });
  }
};

const createExpense = async (req, res) => {
  try {
    const { title, amount, category, type, date, description } = req.body;

    if (!title || amount === undefined || !category) {
      return res.status(400).json({ message: 'Please provide title, amount, and category.' });
    }

    const expense = await dbService.Expense.create({
      userId: req.user.id,
      title,
      amount: Number(amount),
      category,
      type: type || 'expense',
      date: date || new Date(),
      description: description || ''
    });

    res.status(201).json(expense);
  } catch (error) {
    console.error('Error creating expense:', error);
    res.status(500).json({ message: 'Server error creating transaction.' });
  }
};

const updateExpense = async (req, res) => {
  try {
    const { title, amount, category, type, date, description } = req.body;

    const expense = await dbService.Expense.findById(req.params.id);
    if (!expense) {
      return res.status(404).json({ message: 'Transaction not found.' });
    }

    // Ensure user owns expense
    if (expense.userId.toString() !== req.user.id) {
      return res.status(401).json({ message: 'Unauthorized action.' });
    }

    const updated = await dbService.Expense.findByIdAndUpdate(
      req.params.id,
      {
        title: title || expense.title,
        amount: amount !== undefined ? Number(amount) : expense.amount,
        category: category || expense.category,
        type: type || expense.type,
        date: date || expense.date,
        description: description !== undefined ? description : expense.description
      },
      { new: true }
    );

    res.json(updated);
  } catch (error) {
    console.error('Error updating expense:', error);
    res.status(500).json({ message: 'Server error updating transaction.' });
  }
};

const deleteExpense = async (req, res) => {
  try {
    const expense = await dbService.Expense.findById(req.params.id);
    if (!expense) {
      return res.status(404).json({ message: 'Transaction not found.' });
    }

    if (expense.userId.toString() !== req.user.id) {
      return res.status(401).json({ message: 'Unauthorized action.' });
    }

    await dbService.Expense.findByIdAndDelete(req.params.id);
    res.json({ message: 'Transaction deleted successfully.' });
  } catch (error) {
    console.error('Error deleting expense:', error);
    res.status(500).json({ message: 'Server error deleting transaction.' });
  }
};

const getSmartInsights = async (req, res) => {
  try {
    const userId = req.user.id;
    const expenses = await dbService.Expense.find({ userId });
    const budgets = await dbService.Budget.find({ userId });
    const savingsGoals = await dbService.SavingGoal.find({ userId });

    const transactionList = expenses || [];
    const budgetList = budgets || [];

    // Filter incomes vs expenses
    const expenseTransactions = transactionList.filter(t => t.type === 'expense');
    const incomeTransactions = transactionList.filter(t => t.type === 'income');

    // 1. Calculate General Aggregates
    const totalSpent = expenseTransactions.reduce((acc, t) => acc + t.amount, 0);
    const totalEarned = incomeTransactions.reduce((acc, t) => acc + t.amount, 0);
    const currentSavingsBalance = totalEarned - totalSpent;

    // 2. Anomaly Detection (transactions > 2.5x standard deviations, or simpler category spike multiplier)
    const anomalies = [];
    if (expenseTransactions.length > 3) {
      const avgExpense = totalSpent / expenseTransactions.length;
      expenseTransactions.forEach(t => {
        if (t.amount > avgExpense * 2.5) {
          anomalies.push({
            transactionId: t._id,
            title: t.title,
            amount: t.amount,
            category: t.category,
            reason: `Transaction amount ($${t.amount}) is 2.5x higher than your average transactional spend ($${avgExpense.toFixed(2)}).`
          });
        }
      });
    }

    // 3. Dynamic Budget Counselor (Track progress on set budgets vs actual spending)
    const budgetAlerts = [];
    const categoryTotals = {};
    expenseTransactions.forEach(t => {
      categoryTotals[t.category] = (categoryTotals[t.category] || 0) + t.amount;
    });

    budgetList.forEach(b => {
      const spent = categoryTotals[b.category] || 0;
      const pct = (spent / b.limit) * 100;
      if (pct >= 100) {
        budgetAlerts.push({
          category: b.category,
          limit: b.limit,
          spent,
          status: 'danger',
          message: `CRITICAL: You have exceeded your $${b.limit} budget for '${b.category}' by $${(spent - b.limit).toFixed(2)} (${pct.toFixed(0)}% used).`
        });
      } else if (pct >= 80) {
        budgetAlerts.push({
          category: b.category,
          limit: b.limit,
          spent,
          status: 'warning',
          message: `WARNING: You have exhausted ${pct.toFixed(0)}% of your $${b.limit} budget for '${b.category}'. Remaining balance: $${(b.limit - spent).toFixed(2)}.`
        });
      }
    });

    // 4. Linear Regression Savings Predictor (Predict savings over 30, 60, 90 days)
    // We group savings per month to make a regression line.
    // Standard Linear Regression: y = mx + c where:
    // x = chronological month counter (0, 1, 2...), y = savings accumulated
    // If not enough data, we default to current monthly savings rate.
    let prediction30 = currentSavingsBalance;
    let prediction60 = currentSavingsBalance;
    let prediction90 = currentSavingsBalance;
    let trendSlope = 0;

    // Group expenses/incomes by year-month
    const monthlyNet = {};
    transactionList.forEach(t => {
      const dateObj = new Date(t.date);
      const ym = `${dateObj.getFullYear()}-${String(dateObj.getMonth() + 1).padStart(2, '0')}`;
      if (!monthlyNet[ym]) monthlyNet[ym] = { income: 0, expense: 0 };
      if (t.type === 'income') {
        monthlyNet[ym].income += t.amount;
      } else {
        monthlyNet[ym].expense += t.amount;
      }
    });

    const months = Object.keys(monthlyNet).sort();
    if (months.length >= 2) {
      const x = [];
      const y = [];
      let runningTotal = 0;
      
      months.forEach((m, idx) => {
        runningTotal += (monthlyNet[m].income - monthlyNet[m].expense);
        x.push(idx);
        y.push(runningTotal);
      });

      // Linear Regression Formulas
      const n = x.length;
      let sumX = 0, sumY = 0, sumXY = 0, sumXX = 0;
      for (let i = 0; i < n; i++) {
        sumX += x[i];
        sumY += y[i];
        sumXY += x[i] * y[i];
        sumXX += x[i] * x[i];
      }

      const denominator = (n * sumXX - sumX * sumX);
      if (denominator !== 0) {
        trendSlope = (n * sumXY - sumX * sumY) / denominator; // Slope (average growth rate per month)
        const intercept = (sumY - trendSlope * sumX) / n;

        // Predict future values
        // Current index is n-1. 30 days is +1 month, 60 is +2 months, 90 is +3 months.
        prediction30 = trendSlope * (n) + intercept;
        prediction60 = trendSlope * (n + 1) + intercept;
        prediction90 = trendSlope * (n + 2) + intercept;
      } else {
        // Fallback: simple average
        const avgMonthlySavings = currentSavingsBalance / n;
        prediction30 = currentSavingsBalance + avgMonthlySavings;
        prediction60 = currentSavingsBalance + avgMonthlySavings * 2;
        prediction90 = currentSavingsBalance + avgMonthlySavings * 3;
        trendSlope = avgMonthlySavings;
      }
    } else {
      // Default fallback when only 1 or 0 months are present
      // Assume a default monthly savings rate equal to current net balance
      const currentRate = currentSavingsBalance > 0 ? currentSavingsBalance : 100;
      prediction30 = currentSavingsBalance + currentRate;
      prediction60 = currentSavingsBalance + currentRate * 2;
      prediction90 = currentSavingsBalance + currentRate * 3;
      trendSlope = currentRate;
    }

    // 5. Intelligent Recommendations generator
    const recommendations = [];
    if (totalSpent > totalEarned * 0.8) {
      recommendations.push(
        "Financial Alert: Your spending is higher than 80% of your earnings. We highly recommend reviewing non-essential budgets."
      );
    }
    
    if (categoryTotals['Dining Out'] && categoryTotals['Dining Out'] > totalSpent * 0.25) {
      recommendations.push(
        `Action Item: Dining Out accounts for ${(categoryTotals['Dining Out'] / totalSpent * 100).toFixed(0)}% of your total expenditures. Try planning home-cooked meals 3 days a week to save up to $150 monthly.`
      );
    }

    savingsGoals.forEach(g => {
      const remaining = g.targetAmount - g.currentAmount;
      if (remaining > 0) {
        const monthsLeft = Math.max(1, Math.round((new Date(g.desiredDate) - new Date()) / (1000 * 60 * 60 * 24 * 30.4)));
        const reqMonthlyContribution = remaining / monthsLeft;
        if (reqMonthlyContribution > trendSlope) {
          recommendations.push(
            `Goal Accelerator: To reach your '${g.title}' goal on schedule, you need $${reqMonthlyContribution.toFixed(2)}/month. Your current savings rate is $${trendSlope.toFixed(2)}/month. Consider optimizing other categories to close the gap.`
          );
        } else {
          recommendations.push(
            `Healthy Pace: You are on track to easily hit your saving target for '${g.title}' at your current monthly saving rate!`
          );
        }
      }
    });

    if (recommendations.length === 0) {
      recommendations.push(
        "Excellent work! Your financial habits are extremely balanced. Keep it up!"
      );
    }

    res.json({
      summary: {
        totalSpent,
        totalEarned,
        netSavings: currentSavingsBalance,
        savingsRateMonthly: trendSlope
      },
      anomalies,
      budgetAlerts,
      savingsPrediction: {
        current: currentSavingsBalance,
        projected30: Math.max(0, prediction30),
        projected60: Math.max(0, prediction60),
        projected90: Math.max(0, prediction90)
      },
      recommendations
    });
  } catch (error) {
    console.error('Error generating smart insights:', error);
    res.status(500).json({ message: 'Server error generating financial insights.' });
  }
};

module.exports = {
  getExpenses,
  createExpense,
  updateExpense,
  deleteExpense,
  getSmartInsights
};
