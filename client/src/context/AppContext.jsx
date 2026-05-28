import React, { createContext, useState, useEffect, useContext } from 'react';

const AppContext = createContext();

const API_BASE_URL = 'http://localhost:5000/api';

export const AppProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token') || '');
  const [expenses, setExpenses] = useState([]);
  const [budgets, setBudgets] = useState([]);
  const [goals, setGoals] = useState([]);
  const [subscriptions, setSubscriptions] = useState([]);
  const [groups, setGroups] = useState([]);
  const [insights, setInsights] = useState(null);
  const [toasts, setToasts] = useState([]);
  const [loading, setLoading] = useState(true);

  // Floating Glass Notification Helper
  const addToast = (message, type = 'info') => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 4000);
  };

  // Header Generator
  const getAuthHeaders = () => {
    return {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    };
  };

  // 1. Authentication Procedures
  const fetchCurrentUser = async (authToken) => {
    if (!authToken) return;
    try {
      const response = await fetch(`${API_BASE_URL}/auth/me`, {
        headers: { 'Authorization': `Bearer ${authToken}` }
      });
      if (response.ok) {
        const data = await response.json();
        setUser(data);
      } else {
        logoutUser();
      }
    } catch (err) {
      console.error('Error fetching current user profile:', err);
    }
  };

  const loginUser = async (email, password) => {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || 'Login failed.');
      }

      localStorage.setItem('token', data.token);
      setToken(data.token);
      setUser(data.user);
      addToast(`Welcome back, ${data.user.name}!`, 'success');
      return true;
    } catch (err) {
      addToast(err.message || 'Login credentials incorrect.', 'danger');
      return false;
    }
  };

  const registerUser = async (name, email, password) => {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password })
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Registration failed.');
      }

      localStorage.setItem('token', data.token);
      setToken(data.token);
      setUser(data.user);
      addToast(`Account created! Welcome, ${data.user.name}!`, 'success');
      return true;
    } catch (err) {
      addToast(err.message || 'Could not complete registration.', 'danger');
      return false;
    }
  };

  const logoutUser = () => {
    localStorage.removeItem('token');
    setToken('');
    setUser(null);
    setExpenses([]);
    setBudgets([]);
    setGoals([]);
    setSubscriptions([]);
    setGroups([]);
    setInsights(null);
    addToast('Logged out securely.', 'info');
  };

  // 2. Transaction Stream Helpers
  const fetchExpenses = async () => {
    if (!token) return;
    try {
      const response = await fetch(`${API_BASE_URL}/expenses`, {
        headers: getAuthHeaders()
      });
      if (response.ok) {
        const data = await response.json();
        setExpenses(data);
      }
    } catch (err) {
      console.error('Error fetching transaction logs:', err);
    }
  };

  const addExpense = async (expenseData) => {
    try {
      const response = await fetch(`${API_BASE_URL}/expenses`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(expenseData)
      });
      if (response.ok) {
        const data = await response.json();
        setExpenses(prev => [data, ...prev]);
        addToast('Transaction recorded successfully!', 'success');
        fetchInsights(); // Refresh smart recommendations
        return true;
      }
    } catch (err) {
      addToast('Failed to record transaction.', 'danger');
    }
    return false;
  };

  const editExpense = async (id, expenseData) => {
    try {
      const response = await fetch(`${API_BASE_URL}/expenses/${id}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify(expenseData)
      });
      if (response.ok) {
        const data = await response.json();
        setExpenses(prev => prev.map(exp => exp._id === id ? data : exp));
        addToast('Transaction updated successfully!', 'success');
        fetchInsights();
        return true;
      }
    } catch (err) {
      addToast('Failed to update transaction.', 'danger');
    }
    return false;
  };

  const deleteExpense = async (id) => {
    try {
      const response = await fetch(`${API_BASE_URL}/expenses/${id}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
      });
      if (response.ok) {
        setExpenses(prev => prev.filter(exp => exp._id !== id));
        addToast('Transaction removed successfully.', 'info');
        fetchInsights();
        return true;
      }
    } catch (err) {
      addToast('Failed to delete transaction.', 'danger');
    }
    return false;
  };

  const fetchInsights = async () => {
    if (!token) return;
    try {
      const response = await fetch(`${API_BASE_URL}/expenses/insights`, {
        headers: getAuthHeaders()
      });
      if (response.ok) {
        const data = await response.json();
        setInsights(data);
      }
    } catch (err) {
      console.error('Error compiling smart financial insights:', err);
    }
  };

  // 3. Budgets Operations
  const fetchBudgets = async (month) => {
    if (!token) return;
    try {
      const response = await fetch(`${API_BASE_URL}/budgets?month=${month}`, {
        headers: getAuthHeaders()
      });
      if (response.ok) {
        const data = await response.json();
        setBudgets(data);
      }
    } catch (err) {
      console.error('Error fetching budgets:', err);
    }
  };

  const saveBudget = async (category, limit, month) => {
    try {
      const response = await fetch(`${API_BASE_URL}/budgets`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ category, limit, month })
      });
      if (response.ok) {
        const data = await response.json();
        setBudgets(prev => {
          const index = prev.findIndex(b => b.category === category && b.month === month);
          if (index !== -1) {
            return prev.map((b, idx) => idx === index ? data : b);
          } else {
            return [...prev, data];
          }
        });
        addToast(`${category} budget updated to $${limit}!`, 'success');
        fetchInsights();
        return true;
      }
    } catch (err) {
      addToast('Could not save budget limit.', 'danger');
    }
    return false;
  };

  // 4. Saving Goals Operations
  const fetchGoals = async () => {
    if (!token) return;
    try {
      const response = await fetch(`${API_BASE_URL}/saving-goals`, {
        headers: getAuthHeaders()
      });
      if (response.ok) {
        const data = await response.json();
        setGoals(data);
      }
    } catch (err) {
      console.error('Error loading saving goals:', err);
    }
  };

  const addGoal = async (goalData) => {
    try {
      const response = await fetch(`${API_BASE_URL}/saving-goals`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(goalData)
      });
      if (response.ok) {
        const data = await response.json();
        setGoals(prev => [...prev, data]);
        addToast(`Goal '${goalData.title}' established!`, 'success');
        fetchInsights();
        return true;
      }
    } catch (err) {
      addToast('Failed to create saving goal.', 'danger');
    }
    return false;
  };

  const editGoal = async (id, goalData) => {
    try {
      const response = await fetch(`${API_BASE_URL}/saving-goals/${id}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify(goalData)
      });
      if (response.ok) {
        const data = await response.json();
        setGoals(prev => prev.map(goal => goal._id === id ? data : goal));
        addToast('Saving goal successfully updated.', 'success');
        fetchInsights();
        return true;
      }
    } catch (err) {
      addToast('Could not update saving goal.', 'danger');
    }
    return false;
  };

  const deleteGoal = async (id) => {
    try {
      const response = await fetch(`${API_BASE_URL}/saving-goals/${id}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
      });
      if (response.ok) {
        setGoals(prev => prev.filter(goal => goal._id !== id));
        addToast('Saving goal deleted.', 'info');
        fetchInsights();
        return true;
      }
    } catch (err) {
      addToast('Failed to delete saving goal.', 'danger');
    }
    return false;
  };

  // 5. Subscription Operations
  const fetchSubscriptions = async () => {
    if (!token) return;
    try {
      const response = await fetch(`${API_BASE_URL}/subscriptions`, {
        headers: getAuthHeaders()
      });
      if (response.ok) {
        const data = await response.json();
        setSubscriptions(data);
      }
    } catch (err) {
      console.error('Error fetching subscription records:', err);
    }
  };

  const addSubscription = async (subData) => {
    try {
      const response = await fetch(`${API_BASE_URL}/subscriptions`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(subData)
      });
      if (response.ok) {
        const data = await response.json();
        setSubscriptions(prev => [...prev, data]);
        addToast(`Subscription for '${subData.name}' created.`, 'success');
        return true;
      }
    } catch (err) {
      addToast('Failed to record subscription.', 'danger');
    }
    return false;
  };

  const editSubscription = async (id, subData) => {
    try {
      const response = await fetch(`${API_BASE_URL}/subscriptions/${id}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify(subData)
      });
      if (response.ok) {
        const data = await response.json();
        setSubscriptions(prev => prev.map(sub => sub._id === id ? data : sub));
        addToast('Subscription data updated.', 'success');
        return true;
      }
    } catch (err) {
      addToast('Could not modify subscription.', 'danger');
    }
    return false;
  };

  const deleteSubscription = async (id) => {
    try {
      const response = await fetch(`${API_BASE_URL}/subscriptions/${id}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
      });
      if (response.ok) {
        setSubscriptions(prev => prev.filter(sub => sub._id !== id));
        addToast('Subscription cancelled.', 'info');
        return true;
      }
    } catch (err) {
      addToast('Could not delete subscription record.', 'danger');
    }
    return false;
  };

  // 6. Group Bills operations
  const fetchGroups = async () => {
    if (!token) return;
    try {
      const response = await fetch(`${API_BASE_URL}/group-bills`, {
        headers: getAuthHeaders()
      });
      if (response.ok) {
        const data = await response.json();
        setGroups(data);
      }
    } catch (err) {
      console.error('Error fetching group accounts:', err);
    }
  };

  const addGroup = async (name, members) => {
    try {
      const response = await fetch(`${API_BASE_URL}/group-bills`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ name, members })
      });
      if (response.ok) {
        const data = await response.json();
        setGroups(prev => [...prev, data]);
        addToast(`Split group '${name}' created!`, 'success');
        return true;
      }
    } catch (err) {
      addToast('Could not create split group.', 'danger');
    }
    return false;
  };

  const addGroupExpense = async (groupId, expenseData) => {
    try {
      const response = await fetch(`${API_BASE_URL}/group-bills/${groupId}/expense`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(expenseData)
      });
      if (response.ok) {
        const data = await response.json();
        setGroups(prev => prev.map(g => g._id === groupId ? data : g));
        addToast('Group expense recorded!', 'success');
        return true;
      }
    } catch (err) {
      addToast('Failed to add group transaction.', 'danger');
    }
    return false;
  };

  const deleteGroup = async (id) => {
    try {
      const response = await fetch(`${API_BASE_URL}/group-bills/${id}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
      });
      if (response.ok) {
        setGroups(prev => prev.filter(g => g._id !== id));
        addToast('Group removed.', 'info');
        return true;
      }
    } catch (err) {
      addToast('Could not delete group split.', 'danger');
    }
    return false;
  };

  // Sync token and load primary session metadata on startup
  useEffect(() => {
    const initializeData = async () => {
      setLoading(true);
      if (token) {
        await fetchCurrentUser(token);
        await Promise.all([
          fetchExpenses(),
          fetchInsights(),
          fetchGoals(),
          fetchSubscriptions(),
          fetchGroups()
        ]);
        // Default month loader for current budget limits
        const now = new Date();
        const currentMonthString = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
        await fetchBudgets(currentMonthString);
      }
      setLoading(false);
    };
    initializeData();
  }, [token]);

  return (
    <AppContext.Provider value={{
      user, token, expenses, budgets, goals, subscriptions, groups, insights, toasts, loading,
      addToast, loginUser, registerUser, logoutUser,
      fetchExpenses, addExpense, editExpense, deleteExpense, fetchInsights,
      fetchBudgets, saveBudget,
      fetchGoals, addGoal, editGoal, deleteGoal,
      fetchSubscriptions, addSubscription, editSubscription, deleteSubscription,
      fetchGroups, addGroup, addGroupExpense, deleteGroup
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => useContext(AppContext);
