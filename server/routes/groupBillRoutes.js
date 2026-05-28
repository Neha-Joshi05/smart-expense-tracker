const express = require('express');
const router = express.Router();
const {
  getGroupBills,
  createGroupBill,
  addGroupExpense,
  deleteGroupBill
} = require('../controllers/groupBillController');
const authMiddleware = require('../middleware/auth');

router.use(authMiddleware);

router.route('/')
  .get(getGroupBills)
  .post(createGroupBill);

router.route('/:id')
  .delete(deleteGroupBill);

router.route('/:groupId/expense')
  .post(addGroupExpense);

module.exports = router;
