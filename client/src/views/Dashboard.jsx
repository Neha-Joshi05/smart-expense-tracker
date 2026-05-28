import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';

const Dashboard = () => {
  const {
    expenses,
    insights,
    addExpense,
    deleteExpense,
    fetchExpenses,
    fetchInsights
  } = useApp();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('Groceries');
  const [type, setType] = useState('expense');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Sync data on mount
  useEffect(() => {
    fetchExpenses();
    fetchInsights();
  }, []);

  const handleOpenModal = () => {
    setTitle('');
    setAmount('');
    setCategory('Groceries');
    setType('expense');
    setDate(new Date().toISOString().split('T')[0]);
    setDescription('');
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title || !amount) {
      alert('Please fill out Title and Amount.');
      return;
    }

    setSubmitting(true);
    const success = await addExpense({
      title,
      amount: Number(amount),
      category,
      type,
      date,
      description
    });

    if (success) {
      setIsModalOpen(false);
    }
    setSubmitting(false);
  };

  // Process Quick Stats
  const expenseList = expenses || [];
  
  // Total stats
  const totalIncome = expenseList.filter(t => t.type === 'income').reduce((acc, t) => acc + t.amount, 0);
  const totalExpense = expenseList.filter(t => t.type === 'expense').reduce((acc, t) => acc + t.amount, 0);
  const netBalance = totalIncome - totalExpense;

  // Current month stats
  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth();
  
  const currentMonthTransactions = expenseList.filter(t => {
    const tDate = new Date(t.date);
    return tDate.getFullYear() === currentYear && tDate.getMonth() === currentMonth;
  });

  const currentMonthIncome = currentMonthTransactions.filter(t => t.type === 'income').reduce((acc, t) => acc + t.amount, 0);
  const currentMonthExpense = currentMonthTransactions.filter(t => t.type === 'expense').reduce((acc, t) => acc + t.amount, 0);

  // Format currency
  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(val);
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2.5rem' }}>
        <div>
          <h1 className="page-title" style={{ marginBottom: '0.2rem' }}>Financial Command Center</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>Welcome back. Here is your portfolio-grade spending summary.</p>
        </div>
        <button onClick={handleOpenModal} className="btn btn-primary">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <line x1="12" y1="5" x2="12" y2="19"></line>
            <line x1="5" y1="12" x2="19" y2="12"></line>
          </svg>
          <span>Log Transaction</span>
        </button>
      </div>

      {/* KPI Cards */}
      <div className="stats-grid">
        <div className="stat-card glass-panel glass-panel-hover">
          <div className="stat-label">Net Net Balance</div>
          <div className="stat-value" style={{ color: netBalance >= 0 ? 'var(--color-primary)' : 'var(--color-accent-coral)' }}>
            {formatCurrency(netBalance)}
          </div>
          <div className={`stat-trend ${netBalance >= 0 ? 'trend-up' : 'trend-down'}`}>
            <span>{netBalance >= 0 ? 'Positive Savings Surplus' : 'Savings Deficit'}</span>
          </div>
        </div>

        <div className="stat-card glass-panel glass-panel-hover">
          <div className="stat-label">Monthly Spending</div>
          <div className="stat-value">{formatCurrency(currentMonthExpense)}</div>
          <div className="stat-trend trend-down">
            <span>Spend logged in {now.toLocaleString('default', { month: 'long' })}</span>
          </div>
        </div>

        <div className="stat-card glass-panel glass-panel-hover">
          <div className="stat-label">Monthly Inflow</div>
          <div className="stat-value" style={{ color: 'var(--color-accent-green)' }}>
            {formatCurrency(currentMonthIncome)}
          </div>
          <div className="stat-trend trend-up">
            <span>Inflow registered this month</span>
          </div>
        </div>

        <div className="stat-card glass-panel glass-panel-hover">
          <div className="stat-label">Budget Buffer</div>
          <div className="stat-value">
            {currentMonthIncome > 0 ? `${((currentMonthExpense / currentMonthIncome) * 100).toFixed(0)}%` : '0%'}
          </div>
          <div className="stat-trend" style={{ color: 'var(--text-muted)' }}>
            <span>Inflow-to-spend conversion</span>
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '2rem', alignItems: 'start' }}>
        {/* Recent Transactions List */}
        <div className="glass-panel" style={{ padding: '2rem' }}>
          <h2 style={{ fontSize: '1.25rem', fontWeight: '700', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--color-primary)" strokeWidth="2">
              <path d="M12 5v14M5 12h14" />
            </svg>
            Transaction History Logs
          </h2>

          {expenseList.length === 0 ? (
            <div style={{ padding: '4rem 1rem', textAlign: 'center', color: 'var(--text-muted)' }}>
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" style={{ marginBottom: '1rem', opacity: 0.5 }}>
                <circle cx="12" cy="12" r="10" />
                <path d="M8 12h8" />
              </svg>
              <p>No transaction logs discovered in local workspace storage.</p>
              <button onClick={handleOpenModal} className="btn btn-secondary" style={{ marginTop: '1.5rem', fontSize: '0.85rem' }}>Log First Transaction</button>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', maxHeight: '480px', overflowY: 'auto', paddingRight: '0.5rem' }}>
              {expenseList.map(item => (
                <div key={item._id} className="glass-panel" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '1rem 1.25rem', background: 'rgba(255, 255, 255, 0.02)', borderRadius: '12px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', minWidth: 0 }}>
                    <div style={{
                      width: '40px',
                      height: '40px',
                      borderRadius: '10px',
                      background: item.type === 'income' ? 'rgba(46, 204, 113, 0.12)' : 'rgba(255, 107, 107, 0.12)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: item.type === 'income' ? 'var(--color-accent-green)' : 'var(--color-accent-coral)',
                      flexShrink: 0
                    }}>
                      {item.type === 'income' ? (
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <polyline points="23 6 13.5 15.5 8.5 10.5 1 18"></polyline>
                          <polyline points="17 6 23 6 23 12"></polyline>
                        </svg>
                      ) : (
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <polyline points="23 18 13.5 8.5 8.5 13.5 1 6"></polyline>
                          <polyline points="17 18 23 18 23 12"></polyline>
                        </svg>
                      )}
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
                      <span style={{ fontWeight: '600', color: '#fff', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>
                        {item.title}
                      </span>
                      <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                        {item.category} • {new Date(item.date).toLocaleDateString()}
                      </span>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '1.2rem' }}>
                    <span style={{
                      fontWeight: '700',
                      fontSize: '1.1rem',
                      color: item.type === 'income' ? 'var(--color-accent-green)' : 'var(--color-accent-coral)'
                    }}>
                      {item.type === 'income' ? '+' : '-'}{formatCurrency(item.amount)}
                    </span>
                    <button
                      onClick={() => deleteExpense(item._id)}
                      style={{
                        background: 'transparent',
                        border: 'none',
                        color: 'var(--text-dim)',
                        cursor: 'pointer',
                        transition: 'color 0.2s'
                      }}
                      onMouseEnter={e => e.currentTarget.style.color = 'var(--color-accent-coral)'}
                      onMouseLeave={e => e.currentTarget.style.color = 'var(--text-dim)'}
                    >
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <polyline points="3 6 5 6 21 6"></polyline>
                        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                      </svg>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* AI Smart Insights */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          <div className="glass-panel" style={{ padding: '2rem', border: '1px solid rgba(138, 43, 226, 0.2)' }}>
            <h2 style={{ fontSize: '1.2rem', fontWeight: '700', marginBottom: '1.2rem', display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#fff' }}>
              <span style={{ fontSize: '1.4rem' }}>🧠</span>
              AI Smart Insights
            </h2>

            {insights ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
                {/* 30/60/90 Days forecast */}
                <div>
                  <h4 style={{ fontSize: '0.85rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '0.5rem' }}>
                    Savings Growth Projection (Linear Regression)
                  </h4>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginTop: '0.6rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}>
                      <span style={{ color: 'var(--text-muted)' }}>30 Days Target:</span>
                      <span style={{ fontWeight: '700', color: 'var(--color-primary)' }}>{formatCurrency(insights.savingsPrediction?.projected30)}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}>
                      <span style={{ color: 'var(--text-muted)' }}>60 Days Target:</span>
                      <span style={{ fontWeight: '700', color: 'var(--color-primary)' }}>{formatCurrency(insights.savingsPrediction?.projected60)}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}>
                      <span style={{ color: 'var(--text-muted)' }}>90 Days Target:</span>
                      <span style={{ fontWeight: '700', color: 'var(--color-primary)' }}>{formatCurrency(insights.savingsPrediction?.projected90)}</span>
                    </div>
                  </div>
                </div>

                {/* Anomalies section */}
                {insights.anomalies?.length > 0 && (
                  <div style={{ borderTop: '1px solid var(--glass-border)', paddingTop: '1rem' }}>
                    <h4 style={{ fontSize: '0.85rem', color: 'var(--color-accent-coral)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                      ⚠️ Anomaly Alerts
                    </h4>
                    {insights.anomalies.slice(0, 2).map((anom, idx) => (
                      <p key={idx} style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', background: 'rgba(255,107,107,0.06)', padding: '0.6rem', borderRadius: '6px', borderLeft: '3px solid var(--color-accent-coral)', marginBottom: '0.4rem' }}>
                        {anom.reason}
                      </p>
                    ))}
                  </div>
                )}

                {/* Budget Alerts section */}
                {insights.budgetAlerts?.length > 0 && (
                  <div style={{ borderTop: '1px solid var(--glass-border)', paddingTop: '1rem' }}>
                    <h4 style={{ fontSize: '0.85rem', color: 'var(--color-accent-yellow)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '0.5rem' }}>
                      🔔 Budget Warnings
                    </h4>
                    {insights.budgetAlerts.slice(0, 2).map((alert, idx) => (
                      <p key={idx} style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', background: 'rgba(241,196,15,0.06)', padding: '0.6rem', borderRadius: '6px', borderLeft: '3px solid var(--color-accent-yellow)', marginBottom: '0.4rem' }}>
                        {alert.message}
                      </p>
                    ))}
                  </div>
                )}

                {/* Custom Recommendations */}
                <div style={{ borderTop: '1px solid var(--glass-border)', paddingTop: '1rem' }}>
                  <h4 style={{ fontSize: '0.85rem', color: 'var(--color-accent-green)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '0.5rem' }}>
                    💡 Spending Advice
                  </h4>
                  {insights.recommendations?.map((rec, idx) => (
                    <p key={idx} style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginBottom: '0.6rem', lineHeight: '1.4' }}>
                      • {rec}
                    </p>
                  ))}
                </div>
              </div>
            ) : (
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', textAlign: 'center', padding: '1rem' }}>
                Registering first few transactions... Insights will generate dynamically.
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Add Transaction Modal */}
      {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content glass-panel" style={{ background: 'var(--bg-dark)' }}>
            <h3 style={{ fontSize: '1.3rem', fontWeight: '700', marginBottom: '1.5rem', color: '#fff' }}>Log New Financial Record</h3>
            
            <form onSubmit={handleSubmit}>
              <div className="input-group">
                <label className="input-label">Record Title</label>
                <input
                  type="text"
                  className="input-field"
                  placeholder="Grocery Shopping at Whole Foods"
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  disabled={submitting}
                  required
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="input-group">
                  <label className="input-label">Amount ($)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    className="input-field"
                    placeholder="45.50"
                    value={amount}
                    onChange={e => setAmount(e.target.value)}
                    disabled={submitting}
                    required
                  />
                </div>
                
                <div className="input-group">
                  <label className="input-label">Record Type</label>
                  <select
                    className="input-field"
                    value={type}
                    onChange={e => setType(e.target.value)}
                    disabled={submitting}
                  >
                    <option value="expense">Expense (Outflow)</option>
                    <option value="income">Income (Inflow)</option>
                  </select>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="input-group">
                  <label className="input-label">Category</label>
                  <select
                    className="input-field"
                    value={category}
                    onChange={e => setCategory(e.target.value)}
                    disabled={submitting}
                  >
                    <option value="Groceries">Groceries</option>
                    <option value="Dining Out">Dining Out</option>
                    <option value="Utilities">Utilities</option>
                    <option value="Entertainment">Entertainment</option>
                    <option value="Shopping">Shopping</option>
                    <option value="Travel">Travel</option>
                    <option value="Health">Health</option>
                    <option value="Education">Education</option>
                    <option value="Salary">Salary (Income)</option>
                    <option value="Investment">Investment (Income)</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div className="input-group">
                  <label className="input-label">Transaction Date</label>
                  <input
                    type="date"
                    className="input-field"
                    value={date}
                    onChange={e => setDate(e.target.value)}
                    disabled={submitting}
                    required
                  />
                </div>
              </div>

              <div className="input-group">
                <label className="input-label">Add Note / Description (Optional)</label>
                <textarea
                  className="input-field"
                  style={{ minHeight: '80px', resize: 'none' }}
                  placeholder="Weekly shopping run..."
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  disabled={submitting}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '2rem' }}>
                <button type="button" onClick={() => setIsModalOpen(false)} className="btn btn-secondary" disabled={submitting}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting ? 'Writing to storage...' : 'Write Record'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
