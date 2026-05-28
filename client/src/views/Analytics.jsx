import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { Doughnut, Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  ArcElement,
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
} from 'chart.js';

// Register Chart.js components
ChartJS.register(
  ArcElement,
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

const Analytics = () => {
  const {
    expenses,
    budgets,
    fetchBudgets,
    saveBudget,
    fetchExpenses
  } = useApp();

  const [selectedMonth, setSelectedMonth] = useState(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  });

  const [budgetCategory, setBudgetCategory] = useState('Total');
  const [budgetLimit, setBudgetLimit] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchExpenses();
    fetchBudgets(selectedMonth);
  }, [selectedMonth]);

  const handleSaveBudget = async (e) => {
    e.preventDefault();
    if (!budgetLimit || Number(budgetLimit) <= 0) {
      alert('Please enter a valid budget amount.');
      return;
    }

    setSaving(true);
    const success = await saveBudget(budgetCategory, Number(budgetLimit), selectedMonth);
    if (success) {
      setBudgetLimit('');
    }
    setSaving(false);
  };

  // 1. Compile Expenses by Category
  const expenseList = expenses || [];
  
  // Filter expenses matching the active month
  const monthlyExpenses = expenseList.filter(t => {
    if (t.type !== 'expense') return false;
    const tDate = new Date(t.date);
    const ym = `${tDate.getFullYear()}-${String(tDate.getMonth() + 1).padStart(2, '0')}`;
    return ym === selectedMonth;
  });

  const categoryTotals = {};
  monthlyExpenses.forEach(t => {
    categoryTotals[t.category] = (categoryTotals[t.category] || 0) + t.amount;
  });

  // Categories list for charts
  const categories = Object.keys(categoryTotals);
  const categoryValues = Object.values(categoryTotals);

  // 2. Prepare Data for Doughnut Chart (Category allocation)
  const doughnutData = {
    labels: categories.length > 0 ? categories : ['No Expenses'],
    datasets: [
      {
        data: categoryValues.length > 0 ? categoryValues : [1],
        backgroundColor: [
          '#66fcf1', // Teal
          '#8a2be2', // Violet
          '#ff6b6b', // Coral
          '#2ecc71', // Green
          '#f1c40f', // Yellow
          '#3498db', // Blue
          '#e67e22', // Orange
          '#9b59b6', // Amethyst
          '#1abc9c', // Turquoise
          '#95a5a6'  // Slate
        ].slice(0, categories.length > 0 ? categories.length : 1),
        borderColor: 'rgba(255, 255, 255, 0.1)',
        borderWidth: 2,
        hoverOffset: 10
      }
    ]
  };

  const doughnutOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'right',
        labels: {
          color: '#c5c6c7',
          font: { family: 'Outfit', size: 12, weight: '500' },
          padding: 15
        }
      },
      tooltip: {
        backgroundColor: 'rgba(9, 10, 15, 0.95)',
        titleColor: '#fff',
        bodyColor: '#66fcf1',
        titleFont: { family: 'Outfit', weight: 'bold' },
        bodyFont: { family: 'Outfit' },
        borderColor: 'rgba(102, 252, 241, 0.2)',
        borderWidth: 1,
        padding: 12
      }
    }
  };

  // 3. Prepare Data for Bar Chart (Category Limits vs Actual Spend)
  const activeBudgets = budgets || [];
  const barCategories = ['Groceries', 'Dining Out', 'Utilities', 'Entertainment', 'Shopping', 'Travel', 'Health', 'Education', 'Other'];
  
  // Align budgets and expenditures for set limits
  const actualSpends = barCategories.map(cat => categoryTotals[cat] || 0);
  const budgetLimits = barCategories.map(cat => {
    const b = activeBudgets.find(item => item.category === cat);
    return b ? b.limit : 0;
  });

  // Filter out categories where both spent and limit are 0, to keep chart dense and legible
  const filteredBarCategories = [];
  const filteredSpends = [];
  const filteredLimits = [];

  barCategories.forEach((cat, idx) => {
    if (actualSpends[idx] > 0 || budgetLimits[idx] > 0) {
      filteredBarCategories.push(cat);
      filteredSpends.push(actualSpends[idx]);
      filteredLimits.push(budgetLimits[idx]);
    }
  });

  const barData = {
    labels: filteredBarCategories.length > 0 ? filteredBarCategories : ['Add Budget/Spend'],
    datasets: [
      {
        label: 'Spent Amount ($)',
        data: filteredSpends.length > 0 ? filteredSpends : [0],
        backgroundColor: 'rgba(255, 107, 107, 0.85)',
        borderColor: 'var(--color-accent-coral)',
        borderWidth: 1,
        borderRadius: 5
      },
      {
        label: 'Budget Limit ($)',
        data: filteredLimits.length > 0 ? filteredLimits : [0],
        backgroundColor: 'rgba(102, 252, 241, 0.35)',
        borderColor: 'var(--color-primary)',
        borderWidth: 1,
        borderRadius: 5
      }
    ]
  };

  const barOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
        labels: {
          color: '#c5c6c7',
          font: { family: 'Outfit', size: 12 }
        }
      },
      tooltip: {
        backgroundColor: 'rgba(9, 10, 15, 0.95)',
        borderColor: 'rgba(255, 255, 255, 0.08)',
        borderWidth: 1,
        padding: 10,
        titleFont: { family: 'Outfit' },
        bodyFont: { family: 'Outfit' }
      }
    },
    scales: {
      x: {
        grid: { color: 'rgba(255, 255, 255, 0.04)' },
        ticks: { color: '#8e92a4', font: { family: 'Outfit' } }
      },
      y: {
        grid: { color: 'rgba(255, 255, 255, 0.04)' },
        ticks: { color: '#8e92a4', font: { family: 'Outfit' } }
      }
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2.5rem' }}>
        <div>
          <h1 className="page-title" style={{ marginBottom: '0.2rem' }}>Advanced Visual Analytics</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>Set targets and analyze category distributions interactively.</p>
        </div>
        
        {/* Month Selector */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
          <label style={{ fontSize: '0.9rem', color: 'var(--text-muted)', fontWeight: '600' }}>Select Frame:</label>
          <input
            type="month"
            className="input-field"
            style={{ width: '180px', padding: '0.65rem 1rem' }}
            value={selectedMonth}
            onChange={e => setSelectedMonth(e.target.value)}
          />
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '2rem', marginBottom: '2rem', alignItems: 'start' }}>
        {/* Budget Setting Panel */}
        <div className="glass-panel" style={{ padding: '2rem' }}>
          <h2 style={{ fontSize: '1.25rem', fontWeight: '700', marginBottom: '1.5rem', color: '#fff' }}>Configure Category Budgets</h2>
          
          <form onSubmit={handleSaveBudget} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 0.5fr', gap: '1rem', alignItems: 'end', marginBottom: '2rem' }}>
            <div className="input-group" style={{ marginBottom: 0 }}>
              <label className="input-label">Select Category</label>
              <select
                className="input-field"
                value={budgetCategory}
                onChange={e => setBudgetCategory(e.target.value)}
                disabled={saving}
              >
                <option value="Total">Total Overall Budget</option>
                <option value="Groceries">Groceries</option>
                <option value="Dining Out">Dining Out</option>
                <option value="Utilities">Utilities</option>
                <option value="Entertainment">Entertainment</option>
                <option value="Shopping">Shopping</option>
                <option value="Travel">Travel</option>
                <option value="Health">Health</option>
                <option value="Education">Education</option>
                <option value="Other">Other</option>
              </select>
            </div>
            
            <div className="input-group" style={{ marginBottom: 0 }}>
              <label className="input-label">Monthly Limit ($)</label>
              <input
                type="number"
                min="1"
                className="input-field"
                placeholder="Limit Amount"
                value={budgetLimit}
                onChange={e => setBudgetLimit(e.target.value)}
                disabled={saving}
                required
              />
            </div>

            <button type="submit" className="btn btn-primary" style={{ padding: '0.85rem' }} disabled={saving}>
              {saving ? 'Saving...' : 'Set Limit'}
            </button>
          </form>

          {/* Active Budgets List */}
          <h3 style={{ fontSize: '1rem', fontWeight: '700', color: 'var(--text-secondary)', marginBottom: '1rem' }}>Active Limits & Progress</h3>
          {activeBudgets.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', padding: '1rem 0' }}>No budget limits configured for this month.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem', maxHeight: '250px', overflowY: 'auto', paddingRight: '0.4rem' }}>
              {activeBudgets.map(b => {
                const spent = b.category === 'Total' 
                  ? monthlyExpenses.reduce((acc, t) => acc + t.amount, 0)
                  : categoryTotals[b.category] || 0;
                const percent = Math.min(100, (spent / b.limit) * 100);
                
                return (
                  <div key={b._id} style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}>
                      <span style={{ fontWeight: '600', color: '#fff' }}>{b.category}</span>
                      <span style={{ color: 'var(--text-muted)' }}>
                        <strong style={{ color: percent >= 100 ? 'var(--color-accent-coral)' : '#fff' }}>${spent.toFixed(2)}</strong> of ${b.limit} Limit ({percent.toFixed(0)}%)
                      </span>
                    </div>
                    {/* Visual Progress Bar */}
                    <div style={{
                      height: '8px',
                      background: 'rgba(255, 255, 255, 0.05)',
                      borderRadius: '50px',
                      overflow: 'hidden',
                      border: '1px solid rgba(255, 255, 255, 0.05)'
                    }}>
                      <div style={{
                        height: '100%',
                        width: `${percent}%`,
                        background: percent >= 100 ? 'var(--color-accent-coral)' : percent >= 80 ? 'var(--color-accent-yellow)' : 'var(--color-accent-green)',
                        borderRadius: '50px',
                        transition: 'width 0.4s ease-out'
                      }}></div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Doughnut Chart (Distribution) */}
        <div className="glass-panel" style={{ padding: '2rem', height: '100%' }}>
          <h2 style={{ fontSize: '1.25rem', fontWeight: '700', marginBottom: '1rem', color: '#fff' }}>Expenditure Allocation</h2>
          <div style={{ height: '240px', position: 'relative', marginTop: '1rem' }}>
            {monthlyExpenses.length === 0 ? (
              <div style={{ display: 'flex', height: '100%', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                No active expenditures recorded in this month.
              </div>
            ) : (
              <Doughnut data={doughnutData} options={doughnutOptions} />
            )}
          </div>
        </div>
      </div>

      {/* Bar Chart Panel */}
      <div className="glass-panel" style={{ padding: '2rem' }}>
        <h2 style={{ fontSize: '1.25rem', fontWeight: '700', marginBottom: '1.5rem', color: '#fff' }}>Category Budgets Comparison</h2>
        <div style={{ height: '300px', position: 'relative' }}>
          {filteredBarCategories.length === 0 ? (
            <div style={{ display: 'flex', height: '100%', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              Create budgets or enter transactions to visualize comparison analytics.
            </div>
          ) : (
            <Bar data={barData} options={barOptions} />
          )}
        </div>
      </div>
    </div>
  );
};

export default Analytics;
