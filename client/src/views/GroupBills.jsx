import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';

const GroupBills = () => {
  const {
    groups,
    fetchGroups,
    addGroup,
    addGroupExpense,
    deleteGroup
  } = useApp();

  const [activeGroup, setActiveGroup] = useState(null);
  const [isGroupModalOpen, setIsGroupModalOpen] = useState(false);
  const [isExpenseModalOpen, setIsExpenseModalOpen] = useState(false);

  // Group creation states
  const [groupName, setGroupName] = useState('');
  const [groupMembers, setGroupMembers] = useState(['', '']);
  const [creatingGroup, setCreatingGroup] = useState(false);

  // Expense creation states
  const [expDescription, setExpDescription] = useState('');
  const [expAmount, setExpAmount] = useState('');
  const [expPaidBy, setExpPaidBy] = useState('');
  const [expSplitBetween, setExpSplitBetween] = useState([]);
  const [submittingExpense, setSubmittingExpense] = useState(false);

  useEffect(() => {
    fetchGroups();
  }, []);

  // Update active group details when groups change
  useEffect(() => {
    if (activeGroup && groups) {
      const refreshed = groups.find(g => g._id === activeGroup._id);
      if (refreshed) {
        setActiveGroup(refreshed);
      }
    }
  }, [groups]);

  // Handle Group creation members additions
  const handleAddMemberInput = () => {
    setGroupMembers([...groupMembers, '']);
  };

  const handleRemoveMemberInput = (index) => {
    if (groupMembers.length <= 2) return;
    setGroupMembers(groupMembers.filter((_, idx) => idx !== index));
  };

  const handleMemberNameChange = (index, value) => {
    setGroupMembers(groupMembers.map((m, idx) => idx === index ? value : m));
  };

  const handleCreateGroupSubmit = async (e) => {
    e.preventDefault();
    const membersList = groupMembers.map(m => m.trim()).filter(Boolean);
    if (!groupName || membersList.length < 2) {
      alert('Group name and at least 2 members are required.');
      return;
    }

    setCreatingGroup(true);
    const success = await addGroup(groupName, membersList);
    if (success) {
      setIsGroupModalOpen(false);
      setGroupName('');
      setGroupMembers(['', '']);
    }
    setCreatingGroup(false);
  };

  // Open Expense logger
  const handleOpenExpenseModal = () => {
    if (!activeGroup) return;
    setExpDescription('');
    setExpAmount('');
    setExpPaidBy(activeGroup.members[0] || '');
    setExpSplitBetween([...activeGroup.members]);
    setIsExpenseModalOpen(true);
  };

  const handleToggleSplitterMember = (name) => {
    if (expSplitBetween.includes(name)) {
      setExpSplitBetween(expSplitBetween.filter(m => m !== name));
    } else {
      setExpSplitBetween([...expSplitBetween, name]);
    }
  };

  const handleAddExpenseSubmit = async (e) => {
    e.preventDefault();
    if (!expDescription || !expAmount || !expPaidBy || expSplitBetween.length === 0) {
      alert('Please fill out descriptions, valid amounts, who paid, and select splitters.');
      return;
    }

    setSubmittingExpense(true);
    const success = await addGroupExpense(activeGroup._id, {
      description: expDescription,
      amount: Number(expAmount),
      paidBy: expPaidBy,
      splitBetween: expSplitBetween
    });

    if (success) {
      setIsExpenseModalOpen(false);
    }
    setSubmittingExpense(false);
  };

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(val);
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2.5rem' }}>
        <div>
          <h1 className="page-title" style={{ marginBottom: '0.2rem' }}>FinTech Bill Splitter</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>Algorithmic debt resolution with minimized transaction settlements.</p>
        </div>
        
        <button onClick={() => setIsGroupModalOpen(true)} className="btn btn-primary">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
            <circle cx="9" cy="7" r="4" />
            <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
            <path d="M16 3.13a4 4 0 0 1 0 7.75" />
          </svg>
          <span>Establish Split Group</span>
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 2.5fr', gap: '2rem', alignItems: 'start' }}>
        {/* Left Side: Groups list */}
        <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <h3 style={{ fontSize: '1.05rem', fontWeight: '700', color: '#fff', borderBottom: '1px solid var(--glass-border)', paddingBottom: '0.8rem' }}>
            Active Split Groups
          </h3>

          {(groups || []).length === 0 ? (
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', textAlign: 'center', padding: '2rem 0' }}>
              No groups created.
            </p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
              {(groups || []).map(g => (
                <div
                  key={g._id}
                  onClick={() => setActiveGroup(g)}
                  className="glass-panel"
                  style={{
                    padding: '1rem',
                    cursor: 'pointer',
                    background: activeGroup?._id === g._id ? 'rgba(102, 252, 241, 0.08)' : 'rgba(255, 255, 255, 0.01)',
                    borderColor: activeGroup?._id === g._id ? 'var(--color-primary)' : 'var(--glass-border)',
                    transition: 'var(--transition-smooth)'
                  }}
                >
                  <h4 style={{ fontWeight: '600', color: '#fff', fontSize: '0.95rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    {g.name}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        if (confirm('Delete this group?')) {
                          deleteGroup(g._id);
                          if (activeGroup?._id === g._id) setActiveGroup(null);
                        }
                      }}
                      style={{ background: 'transparent', border: 'none', color: 'var(--text-dim)', cursor: 'pointer' }}
                    >
                      ×
                    </button>
                  </h4>
                  <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.3rem' }}>
                    {g.members.length} members • {g.expenses?.length || 0} bills
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right Side: Active Group Visualizer Panel */}
        {activeGroup ? (
          <div className="glass-panel" style={{ padding: '2.2rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--glass-border)', paddingBottom: '1.2rem', marginBottom: '1.8rem' }}>
              <div>
                <h2 style={{ fontSize: '1.4rem', fontWeight: '800', color: '#fff' }}>{activeGroup.name}</h2>
                <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
                  Members: {activeGroup.members.join(', ')}
                </p>
              </div>
              
              <button onClick={handleOpenExpenseModal} className="btn btn-primary" style={{ fontSize: '0.9rem', padding: '0.65rem 1.2rem' }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <line x1="12" y1="5" x2="12" y2="19"></line>
                  <line x1="5" y1="12" x2="19" y2="12"></line>
                </svg>
                <span>Add Group Expense</span>
              </button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '2rem' }}>
              {/* Balances & Settlement Path */}
              <div>
                <h3 style={{ fontSize: '1rem', fontWeight: '700', color: 'var(--color-primary)', marginBottom: '1rem' }}>
                  🔄 Optimal Settlement Pathways
                </h3>
                
                {(!activeGroup.settlements || activeGroup.settlements.length === 0) ? (
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', background: 'rgba(255,255,255,0.01)', padding: '1rem', borderRadius: '8px', border: '1px dashed var(--glass-border)' }}>
                    All group balances are settled! No payments required.
                  </p>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem', marginBottom: '2rem' }}>
                    {activeGroup.settlements.map((s, idx) => (
                      <div key={idx} className="glass-panel" style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '0.9rem 1.25rem',
                        background: 'rgba(138,43,226,0.04)',
                        borderLeft: '4px solid var(--color-accent-purple)'
                      }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                          <span style={{ fontWeight: '600', color: 'var(--color-accent-coral)' }}>{s.from}</span>
                          <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>pays</span>
                          <span style={{ fontWeight: '600', color: 'var(--color-accent-green)' }}>{s.to}</span>
                        </div>
                        <span style={{ fontWeight: '800', color: '#fff', fontSize: '1rem' }}>{formatCurrency(s.amount)}</span>
                      </div>
                    ))}
                  </div>
                )}

                {/* Logged Expenses lists */}
                <h3 style={{ fontSize: '1rem', fontWeight: '700', color: 'var(--text-secondary)', marginBottom: '1rem' }}>
                  📋 Logged Group Bills
                </h3>
                
                {(!activeGroup.expenses || activeGroup.expenses.length === 0) ? (
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>No bills logged in this group yet.</p>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem', maxHeight: '200px', overflowY: 'auto' }}>
                    {activeGroup.expenses.map((exp, idx) => (
                      <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.75rem', background: 'rgba(255,255,255,0.01)', borderRadius: '8px', fontSize: '0.85rem' }}>
                        <div>
                          <div style={{ fontWeight: '600', color: '#fff' }}>{exp.description}</div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.1rem' }}>
                            Paid by {exp.paidBy} • shared by {exp.splitBetween.length} people
                          </div>
                        </div>
                        <span style={{ fontWeight: '700', color: 'var(--color-primary)' }}>{formatCurrency(exp.amount)}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Individual Balance Summary Gauges */}
              <div className="glass-panel" style={{ padding: '1.5rem', background: 'rgba(255,255,255,0.015)' }}>
                <h3 style={{ fontSize: '0.95rem', fontWeight: '700', color: '#fff', marginBottom: '1.2rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  Member Balances
                </h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  {Object.keys(activeGroup.balances || {}).map((person, idx) => {
                    const balance = activeGroup.balances[person];
                    const isOwed = balance > 0.01;
                    const owes = balance < -0.01;

                    return (
                      <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.9rem' }}>
                        <span style={{ fontWeight: '500' }}>{person}</span>
                        <span style={{
                          fontWeight: '700',
                          color: isOwed ? 'var(--color-accent-green)' : owes ? 'var(--color-accent-coral)' : 'var(--text-muted)'
                        }}>
                          {isOwed ? `+${formatCurrency(balance)}` : formatCurrency(balance)}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="glass-panel" style={{ padding: '6rem 2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" style={{ marginBottom: '1rem', opacity: 0.5 }}>
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
              <circle cx="9" cy="7" r="4" />
            </svg>
            <p>Select or create a Group Split account from the sidebar menu to begin resolving shared expenses.</p>
          </div>
        )}
      </div>

      {/* Establish Group Modal */}
      {isGroupModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content glass-panel" style={{ background: 'var(--bg-dark)' }}>
            <h3 style={{ fontSize: '1.3rem', fontWeight: '700', marginBottom: '1.5rem', color: '#fff' }}>Create Split Group</h3>
            
            <form onSubmit={handleCreateGroupSubmit}>
              <div className="input-group">
                <label className="input-label">Group Name</label>
                <input
                  type="text"
                  className="input-field"
                  placeholder="e.g. Rent Roommates, Europe Trip"
                  value={groupName}
                  onChange={e => setGroupName(e.target.value)}
                  disabled={creatingGroup}
                  required
                />
              </div>

              <div className="input-group">
                <label className="input-label" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span>Group Members</span>
                  <button
                    type="button"
                    onClick={handleAddMemberInput}
                    style={{ background: 'transparent', border: 'none', color: 'var(--color-primary)', fontSize: '0.82rem', cursor: 'pointer', outline: 'none' }}
                  >
                    + Add Member
                  </button>
                </label>
                
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', maxHeight: '180px', overflowY: 'auto', paddingRight: '0.3rem' }}>
                  {groupMembers.map((member, index) => (
                    <div key={index} style={{ display: 'flex', gap: '0.5rem' }}>
                      <input
                        type="text"
                        className="input-field"
                        placeholder={`Member #${index + 1}`}
                        value={member}
                        onChange={e => handleMemberNameChange(index, e.target.value)}
                        disabled={creatingGroup}
                        required
                      />
                      {groupMembers.length > 2 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveMemberInput(index)}
                          style={{
                            background: 'transparent',
                            border: 'none',
                            color: 'var(--color-accent-coral)',
                            fontSize: '1.2rem',
                            cursor: 'pointer'
                          }}
                        >
                          ×
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '2rem' }}>
                <button type="button" onClick={() => setIsGroupModalOpen(false)} className="btn btn-secondary" disabled={creatingGroup}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={creatingGroup}>
                  {creatingGroup ? 'Creating...' : 'Initialize Group'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Group Expense Modal */}
      {isExpenseModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content glass-panel" style={{ background: 'var(--bg-dark)' }}>
            <h3 style={{ fontSize: '1.3rem', fontWeight: '700', marginBottom: '1.5rem', color: '#fff' }}>Add Group Expense</h3>
            
            <form onSubmit={handleAddExpenseSubmit}>
              <div className="input-group">
                <label className="input-label">Description</label>
                <input
                  type="text"
                  className="input-field"
                  placeholder="e.g. Dinner, AirBnB booking, Gas"
                  value={expDescription}
                  onChange={e => setExpDescription(e.target.value)}
                  disabled={submittingExpense}
                  required
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '1rem' }}>
                <div className="input-group">
                  <label className="input-label">Amount ($)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    className="input-field"
                    placeholder="Total Cost"
                    value={expAmount}
                    onChange={e => setExpAmount(e.target.value)}
                    disabled={submittingExpense}
                    required
                  />
                </div>

                <div className="input-group">
                  <label className="input-label">Paid By</label>
                  <select
                    className="input-field"
                    value={expPaidBy}
                    onChange={e => setExpPaidBy(e.target.value)}
                    disabled={submittingExpense}
                  >
                    {activeGroup.members.map((m, idx) => (
                      <option key={idx} value={m}>{m}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="input-group">
                <label className="input-label">Split Between Members (Shared Cost)</label>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.6rem', marginTop: '0.3rem' }}>
                  {activeGroup.members.map((m, idx) => {
                    const isChecked = expSplitBetween.includes(m);
                    return (
                      <label key={idx} style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                        padding: '0.5rem',
                        background: isChecked ? 'rgba(102, 252, 241, 0.05)' : 'rgba(255,255,255,0.01)',
                        border: `1px solid ${isChecked ? 'var(--color-primary)' : 'var(--glass-border)'}`,
                        borderRadius: '6px',
                        cursor: 'pointer',
                        fontSize: '0.85rem'
                      }}>
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => handleToggleSplitterMember(m)}
                          disabled={submittingExpense}
                          style={{ accentColor: 'var(--color-primary)' }}
                        />
                        <span style={{ color: isChecked ? '#fff' : 'var(--text-muted)' }}>{m}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '2rem' }}>
                <button type="button" onClick={() => setIsExpenseModalOpen(false)} className="btn btn-secondary" disabled={submittingExpense}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={submittingExpense}>
                  {submittingExpense ? 'Logging...' : 'Record Group Expense'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default GroupBills;
