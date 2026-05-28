import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';

const Login = () => {
  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { loginUser, registerUser, token, addToast } = useApp();
  const navigate = useNavigate();

  // Redirect if logged in
  useEffect(() => {
    if (token) {
      navigate('/dashboard');
    }
  }, [token, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      addToast('Please fill in all credentials.', 'warning');
      return;
    }

    setSubmitting(true);

    if (isRegister) {
      if (!name) {
        addToast('Name is required for registration.', 'warning');
        setSubmitting(false);
        return;
      }
      if (password !== confirmPassword) {
        addToast('Passwords do not match.', 'warning');
        setSubmitting(false);
        return;
      }
      if (password.length < 6) {
        addToast('Password must be at least 6 characters.', 'warning');
        setSubmitting(false);
        return;
      }
      const success = await registerUser(name, email, password);
      if (success) navigate('/dashboard');
    } else {
      const success = await loginUser(email, password);
      if (success) navigate('/dashboard');
    }

    setSubmitting(false);
  };

  return (
    <div style={{
      display: 'flex',
      minHeight: '100vh',
      width: '100vw',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '1.5rem',
      position: 'fixed',
      top: 0,
      left: 0,
      background: 'var(--bg-dark)',
      backgroundImage: 'var(--bg-gradient)',
      overflowY: 'auto'
    }}>
      <div className="glass-panel pulse-glow-active" style={{
        width: '100%',
        maxWidth: '450px',
        padding: '2.5rem',
        textAlign: 'center',
        background: 'rgba(18, 19, 31, 0.65)'
      }}>
        {/* Brand Header */}
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.6rem', marginBottom: '1.5rem' }}>
          <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="var(--color-primary)" strokeWidth="2.5">
            <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
          </svg>
          <span style={{ fontSize: '1.8rem', fontWeight: '800', background: 'linear-gradient(to right, var(--color-primary), var(--color-accent-purple))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            Smart Spend
          </span>
        </div>

        <h2 style={{ fontSize: '1.4rem', fontWeight: '700', marginBottom: '0.5rem', color: '#fff' }}>
          {isRegister ? 'Create Portfolio Account' : 'FinTech Dashboard Login'}
        </h2>
        <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', marginBottom: '2rem' }}>
          {isRegister ? 'Step into full-stack financial monitoring' : 'Access your smart expense tracking console'}
        </p>

        <form onSubmit={handleSubmit}>
          {isRegister && (
            <div className="input-group">
              <label className="input-label">Full Name</label>
              <input
                type="text"
                className="input-field"
                placeholder="John Doe"
                value={name}
                onChange={e => setName(e.target.value)}
                disabled={submitting}
              />
            </div>
          )}

          <div className="input-group">
            <label className="input-label">Email Address</label>
            <input
              type="email"
              className="input-field"
              placeholder="name@university.edu"
              value={email}
              onChange={e => setEmail(e.target.value)}
              disabled={submitting}
            />
          </div>

          <div className="input-group">
            <label className="input-label">Secure Password</label>
            <input
              type="password"
              className="input-field"
              placeholder="••••••••"
              value={password}
              onChange={e => setPassword(e.target.value)}
              disabled={submitting}
            />
          </div>

          {isRegister && (
            <div className="input-group">
              <label className="input-label">Confirm Password</label>
              <input
                type="password"
                className="input-field"
                placeholder="••••••••"
                value={confirmPassword}
                onChange={e => setConfirmPassword(e.target.value)}
                disabled={submitting}
              />
            </div>
          )}

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%', marginTop: '1rem', padding: '0.95rem' }}
            disabled={submitting}
          >
            {submitting ? 'Authenticating API...' : isRegister ? 'Register Account' : 'Authenticate Session'}
          </button>
        </form>

        <div style={{ marginTop: '2rem', borderTop: '1px solid var(--glass-border)', paddingTop: '1.5rem' }}>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
            {isRegister ? 'Already possess a portal profile?' : "Don't hold an active profile?"}
            <button
              onClick={() => {
                setIsRegister(!isRegister);
                setName('');
                setPassword('');
                setConfirmPassword('');
              }}
              style={{
                background: 'transparent',
                border: 'none',
                color: 'var(--color-primary)',
                marginLeft: '0.5rem',
                fontWeight: '600',
                cursor: 'pointer',
                outline: 'none',
                textDecoration: 'underline'
              }}
            >
              {isRegister ? 'Login here' : 'Sign up here'}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
