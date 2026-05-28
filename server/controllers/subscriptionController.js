const dbService = require('../models/dbService');

const getSubscriptions = async (req, res) => {
  try {
    const subscriptions = await dbService.Subscription.find({ userId: req.user.id });
    res.json(subscriptions);
  } catch (error) {
    console.error('Error fetching subscriptions:', error);
    res.status(500).json({ message: 'Server error retrieving subscriptions.' });
  }
};

const createSubscription = async (req, res) => {
  try {
    const { name, cost, billingCycle, nextBillingDate, category, active } = req.body;

    if (!name || cost === undefined || !nextBillingDate) {
      return res.status(400).json({ message: 'Please provide name, cost, and next billing date.' });
    }

    const subscription = await dbService.Subscription.create({
      userId: req.user.id,
      name,
      cost: Number(cost),
      billingCycle: billingCycle || 'monthly',
      nextBillingDate,
      category: category || 'Entertainment',
      active: active !== undefined ? active : true
    });

    res.status(201).json(subscription);
  } catch (error) {
    console.error('Error creating subscription:', error);
    res.status(500).json({ message: 'Server error creating subscription.' });
  }
};

const updateSubscription = async (req, res) => {
  try {
    const { name, cost, billingCycle, nextBillingDate, category, active } = req.body;

    const sub = await dbService.Subscription.findById(req.params.id);
    if (!sub) {
      return res.status(404).json({ message: 'Subscription not found.' });
    }

    if (sub.userId.toString() !== req.user.id) {
      return res.status(401).json({ message: 'Unauthorized action.' });
    }

    const updated = await dbService.Subscription.findByIdAndUpdate(
      req.params.id,
      {
        name: name || sub.name,
        cost: cost !== undefined ? Number(cost) : sub.cost,
        billingCycle: billingCycle || sub.billingCycle,
        nextBillingDate: nextBillingDate || sub.nextBillingDate,
        category: category || sub.category,
        active: active !== undefined ? active : sub.active
      },
      { new: true }
    );

    res.json(updated);
  } catch (error) {
    console.error('Error updating subscription:', error);
    res.status(500).json({ message: 'Server error updating subscription.' });
  }
};

const deleteSubscription = async (req, res) => {
  try {
    const sub = await dbService.Subscription.findById(req.params.id);
    if (!sub) {
      return res.status(404).json({ message: 'Subscription not found.' });
    }

    if (sub.userId.toString() !== req.user.id) {
      return res.status(401).json({ message: 'Unauthorized action.' });
    }

    await dbService.Subscription.findByIdAndDelete(req.params.id);
    res.json({ message: 'Subscription deleted successfully.' });
  } catch (error) {
    console.error('Error deleting subscription:', error);
    res.status(500).json({ message: 'Server error deleting subscription.' });
  }
};

module.exports = {
  getSubscriptions,
  createSubscription,
  updateSubscription,
  deleteSubscription
};
