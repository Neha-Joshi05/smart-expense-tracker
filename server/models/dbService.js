const { checkConnection } = require('../config/db');
const localDB = require('./localDB');

// Mongoose Models
const UserModel = require('./User');
const ExpenseModel = require('./Expense');
const BudgetModel = require('./Budget');
const SavingGoalModel = require('./SavingGoal');
const GroupBillModel = require('./GroupBill');
const SubscriptionModel = require('./Subscription');

// Adapter generator to wrap a MongoDB Model and a local storage collection name
const makeModelAdapter = (mongoModel, collectionName) => {
  return {
    find: async (query = {}) => {
      if (checkConnection()) {
        return await mongoModel.find(query).sort({ createdAt: -1 });
      }
      // Map MongoDB operators/queries where simple key matching is done by localDB
      // For userId: we want to match exact string
      const localQuery = { ...query };
      if (localQuery.userId && typeof localQuery.userId === 'object') {
        localQuery.userId = localQuery.userId.toString();
      }
      return localDB.find(collectionName, localQuery).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    },

    findOne: async (query = {}) => {
      if (checkConnection()) {
        return await mongoModel.findOne(query);
      }
      return localDB.findOne(collectionName, query);
    },

    findById: async (id) => {
      if (checkConnection()) {
        return await mongoModel.findById(id);
      }
      return localDB.findById(collectionName, id);
    },

    create: async (data) => {
      if (checkConnection()) {
        return await mongoModel.create(data);
      }
      return localDB.create(collectionName, data);
    },

    findByIdAndUpdate: async (id, updates, options = { new: true }) => {
      if (checkConnection()) {
        return await mongoModel.findByIdAndUpdate(id, updates, options);
      }
      return localDB.findByIdAndUpdate(collectionName, id, updates);
    },

    findByIdAndDelete: async (id) => {
      if (checkConnection()) {
        return await mongoModel.findByIdAndDelete(id);
      }
      return localDB.findByIdAndDelete(collectionName, id);
    },

    deleteMany: async (query = {}) => {
      if (checkConnection()) {
        return await mongoModel.deleteMany(query);
      }
      return localDB.deleteMany(collectionName, query);
    }
  };
};

module.exports = {
  User: makeModelAdapter(UserModel, 'users'),
  Expense: makeModelAdapter(ExpenseModel, 'expenses'),
  Budget: makeModelAdapter(BudgetModel, 'budgets'),
  SavingGoal: makeModelAdapter(SavingGoalModel, 'savinggoals'),
  GroupBill: makeModelAdapter(GroupBillModel, 'groupbills'),
  Subscription: makeModelAdapter(SubscriptionModel, 'subscriptions')
};
