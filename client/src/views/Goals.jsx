import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';

const Goals = () => {
  const {
    goals,
    fetchGoals,
    addGoal,
    editGoal,
    deleteGoal
  } = useApp();

  const [isGoalModalOpen, setIsGoalModalOpen] = useState(false);
  const [isFundModalOpen, setIsFundModalOpen] = useState(false);
  
  // Goal creation states
  const [title, setTitle] = useState('');
  const [targetAmount, setTargetAmount] = useState('');
  const [currentAmount, setCurrentAmount] = useState('');
  const [desiredDate, setDesiredDate] = useState(new Date().toISOString().split('T')[0]);
  const [submittingGoal, setSubmittingGoal] = useState(false);

  // Funding states
  const [selectedGoal, setSelectedGoal] = useState(null);
  const [fundAmount, setFundAmount] = useState('');
  const [funding, setFunding] = useState(false);

  useEffect(() => {
    fetchGoals();
  }, []);

  const handleOpenGoalModal = () => {
    setTitle('');
    setTargetAmount('');
    setCurrentAmount('');
    setDesiredDate(new Date().toISOString().split('T')[0]);
    setIsGoalModalOpen(true);
  };

  const handleCreateGoalSubmit = async (e) => {
    e.preventDefault();
    if (!title || !targetAmount || !desiredDate) {
      alert('Goal title, target amount, and desired target date are required.');
      return;
    }

    setSubmittingGoal(true);
    const success = await addGoal({
      title,
      targetAmount: Number(targetAmount),
      currentAmount: Number(currentAmount || 0),
      desiredDate
    });

    if (success) {
      setIsGoalModalOpen(false);
    }
    setSubmittingGoal(false);
  };

  const handleOpenFundModal = (goal) => {
    setSelectedGoal(goal);
    setFundAmount('');
    setIsFundModalOpen(true);
  };

  const handleFundSubmit = async (e) => {
    e.preventDefault();
    if (!fundAmount || Number(fundAmount) <= 0) {
      alert('Please enter a valid funding amount.');
      return;
    }

    setFunding(true);
    const newCurrent = (selectedGoal.currentAmount || 0) + Number(fundAmount);
    const success = await editGoal(selectedGoal._id, {
      currentAmount: newCurrent
    });

    if (success) {
      setIsFundModalOpen(false);
      setSelectedGoal(null);
    }
    setFunding(false);
  };

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(val);
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2.5rem' }}>
        <div>
          <h1 className="page-title" style={{ marginBottom: '0.2rem' }}>Saving Target Goals</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>Establish goals, track progress thresholds, and fund active targets.</p>
        </div>
        
        <button onClick={handleOpenGoalModal} className="btn btn-primary">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <line x1="12" y1="5" x2="12" y2="19"></line>
            <line x1="5" y1="12" x2="19" y2="12"></line>
          </svg>
          <span>Establish Saving Goal</span>
        </button>
      </div>

      {/* Goals Board Grid */}
      {(goals || []).length === 0 ? (
        <div className="glass-panel" style={{ padding: '6rem 2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" style={{ marginBottom: '1rem', opacity: 0.5 }}>
            <circle cx="12" cy="12" r="10" />
            <polygon points="12 8 8 12 12 16 12 8" />
          </svg>
          <p>No active saving goals configured. Create target goals to begin tracking.</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1.5rem' }}>
          {(goals || []).map(goal => {
            const percent = Math.min(100, Math.round(((goal.currentAmount || 0) / goal.targetAmount) * 100));
            const remaining = Math.max(0, goal.targetAmount - (goal.currentAmount || 0));
            const daysLeft = Math.max(0, Math.round((new Date(goal.desiredDate) - new Date()) / (1000 * 60 * 60 * 24)));

            return (
              <div key={goal._id} className="glass-panel glass-panel-hover" style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1.5rem', background: 'rgba(255,255,255,0.015)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <h4 style={{ fontWeight: '700', color: '#fff', fontSize: '1.15rem' }}>{goal.title}</h4>
                    <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Target Frame: {daysLeft} days remaining</span>
                  </div>
                  
                  <button
                    onClick={() => { if (confirm('Delete saving goal?')) deleteGoal(goal._id); }}
                    style={{ background: 'transparent', border: 'none', color: 'var(--text-dim)', cursor: 'pointer' }}
                    onMouseEnter={e => e.currentTarget.style.color = 'var(--color-accent-coral)'}
                    onMouseLeave={e => e.currentTarget.style.color = 'var(--text-dim)'}
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <polyline points="3 6 5 6 21 6"></polyline>
                      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                    </svg>
                  </button>
                </div>

                {/* Progress Gauges */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                    <span style={{ color: 'var(--text-muted)' }}>Accumulated Progress:</span>
                    <span style={{ fontWeight: '700', color: 'var(--color-primary)' }}>{percent}%</span>
                  </div>
                  <div style={{
                    height: '10px',
                    background: 'rgba(255, 255, 255, 0.04)',
                    borderRadius: '50px',
                    overflow: 'hidden',
                    border: '1px solid rgba(255, 255, 255, 0.04)'
                  }}>
                    <div style={{
                      height: '100%',
                      width: `${percent}%`,
                      background: 'linear-gradient(90deg, var(--color-accent-purple) 0%, var(--color-primary) 100%)',
                      borderRadius: '50px',
                      transition: 'width 0.4s ease-out'
                    }}></div>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', borderTop: '1px solid var(--glass-border)', paddingTop: '1.2rem', fontSize: '0.85rem' }}>
                  <div>
                    <span style={{ color: 'var(--text-muted)', display: 'block' }}>Saved Balance</span>
                    <strong style={{ color: 'var(--color-accent-green)', fontSize: '1.05rem' }}>{formatCurrency(goal.currentAmount || 0)}</strong>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <span style={{ color: 'var(--text-muted)', display: 'block' }}>Target Ceiling</span>
                    <strong style={{ color: '#fff', fontSize: '1.05rem' }}>{formatCurrency(goal.targetAmount)}</strong>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '1rem', marginTop: '0.5rem' }}>
                  <div style={{
                    flex: 1,
                    background: 'rgba(255,255,255,0.015)',
                    padding: '0.5rem',
                    borderRadius: '8px',
                    border: '1px solid var(--glass-border)',
                    fontSize: '0.78rem',
                    color: 'var(--text-muted)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}>
                    Remaining: {formatCurrency(remaining)}
                  </div>
                  
                  <button onClick={() => handleOpenFundModal(goal)} className="btn btn-primary" style={{ fontSize: '0.8rem', padding: '0.5rem 1.2rem', borderRadius: '8px' }}>
                    💸 Fund Goal
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create Goal Modal */}
      {isGoalModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content glass-panel" style={{ background: 'var(--bg-dark)' }}>
            <h3 style={{ fontSize: '1.3rem', fontWeight: '700', marginBottom: '1.5rem', color: '#fff' }}>Establish Saving Target Goal</h3>
            
            <form onSubmit={handleCreateGoalSubmit}>
              <div className="input-group">
                <label className="input-label">Goal Name / Description</label>
                <input
                  type="text"
                  className="input-field"
                  placeholder="e.g. Purchase MacBook Pro, Emergency Fund"
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  disabled={submittingGoal}
                  required
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="input-group">
                  <label className="input-label">Target Goal Amount ($)</label>
                  <input
                    type="number"
                    min="1"
                    className="input-field"
                    placeholder="2500"
                    value={targetAmount}
                    onChange={e => setTargetAmount(e.target.value)}
                    disabled={submittingGoal}
                    required
                  />
                </div>

                <div className="input-group">
                  <label className="input-label">Initial Savings Balance ($)</label>
                  <input
                    type="number"
                    min="0"
                    className="input-field"
                    placeholder="e.g. 100 (Optional)"
                    value={currentAmount}
                    onChange={e => setCurrentAmount(e.target.value)}
                    disabled={submittingGoal}
                  />
                </div>
              </div>

              <div className="input-group">
                <label className="input-label">Desired Target Date</label>
                <input
                  type="date"
                  className="input-field"
                  value={desiredDate}
                  onChange={e => setDesiredDate(e.target.value)}
                  disabled={submittingGoal}
                  required
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '2rem' }}>
                <button type="button" onClick={() => setIsGoalModalOpen(false)} className="btn btn-secondary" disabled={submittingGoal}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={submittingGoal}>
                  {submittingGoal ? 'Establishing...' : 'Establish Goal'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Fund Goal Modal */}
      {isFundModalOpen && selectedGoal && (
        <div className="modal-overlay">
          <div className="modal-content glass-panel" style={{ background: 'var(--bg-dark)', maxWidth: '400px' }}>
            <h3 style={{ fontSize: '1.2rem', fontWeight: '700', marginBottom: '0.5rem', color: '#fff' }}>Allocate Funds</h3>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
              Add savings to your goal: <strong>{selectedGoal.title}</strong>
            </p>
            
            <form onSubmit={handleFundSubmit}>
              <div className="input-group">
                <label className="input-label">Funding Amount ($)</label>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  className="input-field"
                  placeholder="e.g. 50.00"
                  value={fundAmount}
                  onChange={e => setFundAmount(e.target.value)}
                  disabled={funding}
                  required
                  autoFocus
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '2rem' }}>
                <button type="button" onClick={() => { setIsFundModalOpen(false); setSelectedGoal(null); }} className="btn btn-secondary" disabled={funding}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={funding}>
                  {funding ? 'Processing...' : 'Transfer Funds'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Goals;
