const dbService = require('../models/dbService');

// Algorithmic Debt Minimization (Greedy Graph Balance Solver)
const calculateSettlements = (members, expenses) => {
  // 1. Initialize balances map for all members to 0
  const balances = {};
  members.forEach(m => {
    balances[m] = 0;
  });

  // 2. Loop through all expenses to credit the payer and debit the split beneficiaries
  expenses.forEach(exp => {
    const { amount, paidBy, splitBetween } = exp;
    if (amount <= 0 || !splitBetween || splitBetween.length === 0) return;

    // Credit the person who paid
    if (balances[paidBy] !== undefined) {
      balances[paidBy] += amount;
    }

    // Debit each person sharing the expense
    const splitShare = amount / splitBetween.length;
    splitBetween.forEach(person => {
      if (balances[person] !== undefined) {
        balances[person] -= splitShare;
      }
    });
  });

  // 3. Separate members into debtors (negative balance) and creditors (positive balance)
  const debtors = [];
  const creditors = [];

  Object.keys(balances).forEach(person => {
    const bal = balances[person];
    // Round to 2 decimal places to avoid floating point issues
    const roundedBal = Math.round(bal * 100) / 100;
    balances[person] = roundedBal;

    if (roundedBal < -0.01) {
      debtors.push({ name: person, amount: -roundedBal });
    } else if (roundedBal > 0.01) {
      creditors.push({ name: person, amount: roundedBal });
    }
  });

  // 4. Greedy Settlement Solver
  const settlements = [];
  
  // Sort debtors and creditors descending by the amount they owe or are owed
  debtors.sort((a, b) => b.amount - a.amount);
  creditors.sort((a, b) => b.amount - a.amount);

  let dIdx = 0;
  let cIdx = 0;

  while (dIdx < debtors.length && cIdx < creditors.length) {
    const debtor = debtors[dIdx];
    const creditor = creditors[cIdx];

    // Find the minimum amount that can be settled
    const settleAmount = Math.min(debtor.amount, creditor.amount);

    if (settleAmount > 0.01) {
      settlements.push({
        from: debtor.name,
        to: creditor.name,
        amount: Math.round(settleAmount * 100) / 100
      });
    }

    // Update their remaining balances
    debtor.amount -= settleAmount;
    creditor.amount -= settleAmount;

    // Move pointers if fully settled
    if (debtor.amount <= 0.01) {
      dIdx++;
    }
    if (creditor.amount <= 0.01) {
      cIdx++;
    }
  }

  return {
    balances,
    settlements
  };
};

const getGroupBills = async (req, res) => {
  try {
    const groups = await dbService.GroupBill.find({ userId: req.user.id });
    
    // Enrich each group with computed balances and optimal settlement pathways
    const enrichedGroups = (groups || []).map(group => {
      const { balances, settlements } = calculateSettlements(group.members, group.expenses);
      return {
        ...group,
        balances,
        settlements
      };
    });

    res.json(enrichedGroups);
  } catch (error) {
    console.error('Error fetching group bills:', error);
    res.status(500).json({ message: 'Server error retrieving group bills.' });
  }
};

const createGroupBill = async (req, res) => {
  try {
    const { name, members } = req.body;

    if (!name || !members || !Array.isArray(members) || members.length < 2) {
      return res.status(400).json({ message: 'Please provide group name and at least 2 group members.' });
    }

    // Trim whitespace and remove duplicates from members list
    const cleanedMembers = [...new Set(members.map(m => m.trim()).filter(Boolean))];

    const group = await dbService.GroupBill.create({
      userId: req.user.id,
      name,
      members: cleanedMembers,
      expenses: []
    });

    const { balances, settlements } = calculateSettlements(group.members, group.expenses);

    res.status(201).json({
      ...group,
      balances,
      settlements
    });
  } catch (error) {
    console.error('Error creating group bill:', error);
    res.status(500).json({ message: 'Server error creating group bill.' });
  }
};

const addGroupExpense = async (req, res) => {
  try {
    const { description, amount, paidBy, splitBetween } = req.body;
    const { groupId } = req.params;

    if (!description || !amount || !paidBy || !splitBetween || !Array.isArray(splitBetween) || splitBetween.length === 0) {
      return res.status(400).json({ message: 'Please provide all details (description, amount, paidBy, and splitBetween list).' });
    }

    const group = await dbService.GroupBill.findById(groupId);
    if (!group) {
      return res.status(404).json({ message: 'Group not found.' });
    }

    if (group.userId.toString() !== req.user.id) {
      return res.status(401).json({ message: 'Unauthorized action.' });
    }

    // Verify all members in transaction belong to the group
    const isValidPayer = group.members.includes(paidBy);
    const areValidSplitters = splitBetween.every(m => group.members.includes(m));

    if (!isValidPayer || !areValidSplitters) {
      return res.status(400).json({ message: 'Selected transaction members must belong to this group.' });
    }

    // Append expense to group sub-document list
    const newExpense = {
      description,
      amount: Number(amount),
      paidBy,
      splitBetween,
      date: new Date()
    };

    const updatedExpenses = [...group.expenses, newExpense];

    const updatedGroup = await dbService.GroupBill.findByIdAndUpdate(
      groupId,
      { expenses: updatedExpenses },
      { new: true }
    );

    const { balances, settlements } = calculateSettlements(updatedGroup.members, updatedGroup.expenses);

    res.json({
      ...updatedGroup,
      balances,
      settlements
    });
  } catch (error) {
    console.error('Error adding group expense:', error);
    res.status(500).json({ message: 'Server error adding expense to group.' });
  }
};

const deleteGroupBill = async (req, res) => {
  try {
    const group = await dbService.GroupBill.findById(req.params.id);
    if (!group) {
      return res.status(404).json({ message: 'Group not found.' });
    }

    if (group.userId.toString() !== req.user.id) {
      return res.status(401).json({ message: 'Unauthorized action.' });
    }

    await dbService.GroupBill.findByIdAndDelete(req.params.id);
    res.json({ message: 'Group deleted successfully.' });
  } catch (error) {
    console.error('Error deleting group:', error);
    res.status(500).json({ message: 'Server error deleting group bill.' });
  }
};

module.exports = {
  getGroupBills,
  createGroupBill,
  addGroupExpense,
  deleteGroupBill
};
