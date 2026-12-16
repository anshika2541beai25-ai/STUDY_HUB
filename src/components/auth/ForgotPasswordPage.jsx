import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { BrandLogo } from '../common/Icons';


function ForgotPasswordPage() {
  const navigate = useNavigate();
  const { sendPasswordReset, isSupabaseConfigured } = useAuth();

  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!email.trim() || !/\S+@\S+\.\S+/.test(email)) {
      setError('Please enter a valid registered email address.');
      return;
    }

    setIsLoading(true);
    try {
      const res = await sendPasswordReset(email.trim());
      if (!res.ok) {
        setError(res.message);
      } else {
        setSuccess(res.message);
        if (!isSupabaseConfigured) {
          setTimeout(() => {
            navigate(`/reset-password?email=${encodeURIComponent(email.trim())}`);
          }, 1000);
        }
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <header className="login-header">
          <div className="login-logo" style={{ color: 'var(--primary-medium)', display: 'flex', justifyContent: 'center' }}>
            <BrandLogo size={44} />
          </div>
          <h1 className="login-title">Forgot Password</h1>
          <p className="login-subtitle">Enter your registered email to reset your password</p>
        </header>

        {error && <div className="error-message">{error}</div>}
        {success && <div className="success-message">{success}</div>}

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label className="form-label" htmlFor="reset-email">Registered Email Address</label>
            <input
              id="reset-email"
              type="email"
              className="form-input"
              placeholder="e.g. aarav@studysphere.edu"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <button type="submit" className="btn-primary" disabled={isLoading}>
            {isLoading ? 'Sending Reset Link...' : 'Send Password Reset Link'}
          </button>
        </form>

        <div style={{ textAlign: 'center', marginTop: '20px', fontSize: '0.9rem' }}>
          <Link to="/login" style={{ color: 'var(--primary-dark)', fontWeight: '600', textDecoration: 'none' }}>
            ← Back to Sign In
          </Link>
        </div>
      </div>
    </div>
  );
}

export default ForgotPasswordPage;
