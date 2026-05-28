const express = require('express');
const router = express.Router();
const {
  getExpenses,
  createExpense,
  updateExpense,
  deleteExpense,
  getSmartInsights
} = require('../controllers/expenseController');
const authMiddleware = require('../middleware/auth');

router.use(authMiddleware);

router.route('/')
  .get(getExpenses)
  .post(createExpense);

router.route('/insights')
  .get(getSmartInsights);

router.route('/:id')
  .put(updateExpense)
  .delete(deleteExpense);

module.exports = router;
