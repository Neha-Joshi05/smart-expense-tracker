import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';

const Subscriptions = () => {
  const {
    subscriptions,
    fetchSubscriptions,
    addSubscription,
    deleteSubscription
  } = useApp();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [cost, setCost] = useState('');
  const [billingCycle, setBillingCycle] = useState('monthly');
  const [nextBillingDate, setNextBillingDate] = useState(new Date().toISOString().split('T')[0]);
  const [category, setCategory] = useState('Entertainment');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchSubscriptions();
  }, []);

  const handleOpenModal = () => {
    setName('');
    setCost('');
    setBillingCycle('monthly');
    setNextBillingDate(new Date().toISOString().split('T')[0]);
    setCategory('Entertainment');
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name || !cost || !nextBillingDate) {
      alert('Please fill out Name, Cost, and Next Renewal Date.');
      return;
    }

    setSubmitting(true);
    const success = await addSubscription({
      name,
      cost: Number(cost),
      billingCycle,
      nextBillingDate,
      category
    });

    if (success) {
      setIsModalOpen(false);
    }
    setSubmitting(false);
  };

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(val);
  };

  // Calculate total monthly commitment
  const activeSubs = subscriptions || [];
  const totalMonthlyCommitment = activeSubs.reduce((acc, sub) => {
    if (!sub.active) return acc;
    if (sub.billingCycle === 'monthly') {
      return acc + sub.cost;
    } else if (sub.billingCycle === 'yearly') {
      return acc + (sub.cost / 12);
    } else if (sub.billingCycle === 'weekly') {
      return acc + (sub.cost * 4.33);
    }
    return acc;
  }, 0);

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2.5rem' }}>
        <div>
          <h1 className="page-title" style={{ marginBottom: '0.2rem' }}>Recurring Subscriptions</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>Monitor and optimize recurring monthly commitments.</p>
        </div>
        
        <button onClick={handleOpenModal} className="btn btn-primary">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <line x1="12" y1="5" x2="12" y2="19"></line>
            <line x1="5" y1="12" x2="19" y2="12"></line>
          </svg>
          <span>Log Subscription</span>
        </button>
      </div>

      {/* Subscription Summary */}
      <div className="stats-grid" style={{ gridTemplateColumns: '1.5fr 1fr' }}>
        <div className="stat-card glass-panel" style={{ background: 'rgba(138,43,226,0.04)', border: '1px solid rgba(138,43,226,0.2)' }}>
          <div className="stat-label">Total Monthly Commitment</div>
          <div className="stat-value" style={{ color: 'var(--color-primary)' }}>
            {formatCurrency(totalMonthlyCommitment)}
          </div>
          <div className="stat-trend trend-down" style={{ color: 'var(--text-muted)' }}>
            <span>Projected recurring cost across active services</span>
          </div>
        </div>

        <div className="stat-card glass-panel">
          <div className="stat-label">Tracked Subscriptions</div>
          <div className="stat-value">{activeSubs.length}</div>
          <div className="stat-trend" style={{ color: 'var(--text-muted)' }}>
            <span>Active service accounts in focus</span>
          </div>
        </div>
      </div>

      {/* Subscription Grid Board */}
      <h3 style={{ fontSize: '1.1rem', fontWeight: '700', color: '#fff', marginBottom: '1.2rem' }}>Monitored Subscriptions</h3>
      
      {activeSubs.length === 0 ? (
        <div className="glass-panel" style={{ padding: '6rem 2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" style={{ marginBottom: '1rem', opacity: 0.5 }}>
            <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
            <line x1="16" y1="2" x2="16" y2="6" />
          </svg>
          <p>No active subscription plans registered. Log service details to begin monitoring.</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1.5rem' }}>
          {activeSubs.map(sub => (
            <div key={sub._id} className="glass-panel glass-panel-hover" style={{ padding: '1.8rem', display: 'flex', flexDirection: 'column', gap: '1.2rem', background: 'rgba(255,255,255,0.015)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
                  <div style={{
                    width: '38px',
                    height: '38px',
                    borderRadius: '10px',
                    background: 'rgba(102, 252, 241, 0.08)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'var(--color-primary)',
                    fontWeight: '700',
                    fontSize: '1rem'
                  }}>
                    {sub.name[0]?.toUpperCase() || 'S'}
                  </div>
                  <div>
                    <h4 style={{ fontWeight: '600', color: '#fff', fontSize: '1rem' }}>{sub.name}</h4>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{sub.category}</span>
                  </div>
                </div>

                <button
                  onClick={() => deleteSubscription(sub._id)}
                  style={{
                    background: 'transparent',
                    border: 'none',
                    color: 'var(--text-dim)',
                    cursor: 'pointer',
                    fontSize: '1rem'
                  }}
                  onMouseEnter={e => e.currentTarget.style.color = 'var(--color-accent-coral)'}
                  onMouseLeave={e => e.currentTarget.style.color = 'var(--text-dim)'}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <polyline points="3 6 5 6 21 6"></polyline>
                    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                  </svg>
                </button>
              </div>

              <div style={{ borderTop: '1px solid var(--glass-border)', paddingTop: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Renewal Cycle: {sub.billingCycle}</span>
                <span style={{ fontSize: '1.25rem', fontWeight: '800', color: '#fff' }}>
                  {formatCurrency(sub.cost)}
                </span>
              </div>

              <div style={{
                background: 'rgba(255,255,255,0.01)',
                padding: '0.6rem',
                borderRadius: '8px',
                fontSize: '0.75rem',
                color: 'var(--text-muted)',
                textAlign: 'center',
                border: '1px solid var(--glass-border)'
              }}>
                📅 Next Payment: {new Date(sub.nextBillingDate).toLocaleDateString()}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Log Subscription Modal */}
      {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content glass-panel" style={{ background: 'var(--bg-dark)' }}>
            <h3 style={{ fontSize: '1.3rem', fontWeight: '700', marginBottom: '1.5rem', color: '#fff' }}>Track Subscription Service</h3>
            
            <form onSubmit={handleSubmit}>
              <div className="input-group">
                <label className="input-label">Service Name</label>
                <input
                  type="text"
                  className="input-field"
                  placeholder="e.g. Netflix, Spotify Premium, Adobe Creative"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  disabled={submitting}
                  required
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '1rem' }}>
                <div className="input-group">
                  <label className="input-label">Cost ($)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    className="input-field"
                    placeholder="14.99"
                    value={cost}
                    onChange={e => setCost(e.target.value)}
                    disabled={submitting}
                    required
                  />
                </div>

                <div className="input-group">
                  <label className="input-label">Billing Cycle</label>
                  <select
                    className="input-field"
                    value={billingCycle}
                    onChange={e => setBillingCycle(e.target.value)}
                    disabled={submitting}
                  >
                    <option value="weekly">Weekly Cycle</option>
                    <option value="monthly">Monthly Cycle</option>
                    <option value="yearly">Yearly Cycle</option>
                  </select>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="input-group">
                  <label className="input-label">Next Renewal Date</label>
                  <input
                    type="date"
                    className="input-field"
                    value={nextBillingDate}
                    onChange={e => setNextBillingDate(e.target.value)}
                    disabled={submitting}
                    required
                  />
                </div>

                <div className="input-group">
                  <label className="input-label">Category</label>
                  <select
                    className="input-field"
                    value={category}
                    onChange={e => setCategory(e.target.value)}
                    disabled={submitting}
                  >
                    <option value="Entertainment">Entertainment</option>
                    <option value="Software/SaaS">Software / SaaS</option>
                    <option value="Gym/Health">Gym / Health</option>
                    <option value="Utilities">Utilities</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '2rem' }}>
                <button type="button" onClick={() => setIsModalOpen(false)} className="btn btn-secondary" disabled={submitting}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting ? 'Creating...' : 'Track Service'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Subscriptions;
