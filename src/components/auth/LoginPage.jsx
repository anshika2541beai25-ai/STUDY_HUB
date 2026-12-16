import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { BrandLogo } from '../common/Icons';


function LoginPage() {
  const { login, isSupabaseConfigured } = useAuth();

  const [selectedRole, setSelectedRole] = useState('Student');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [errorMessage, setErrorMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Field-level validation
  const validate = () => {
    const e = {};
    if (!email.trim()) {
      e.email = 'Email address is required.';
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      e.email = 'Please enter a valid college or personal email address.';
    }

    if (!password) {
      e.password = 'Password is required.';
    } else if (password.length < 6) {
      e.password = 'Password must be at least 6 characters.';
    }
    return e;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const fieldErrors = validate();
    if (Object.keys(fieldErrors).length > 0) {
      setErrors(fieldErrors);
      setErrorMessage('');
      return;
    }
    setErrors({});
    setErrorMessage('');
    setIsSubmitting(true);

    try {
      const res = await login(selectedRole, { email: email.trim(), password });
      if (!res.ok) {
        setErrorMessage(res.message);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <header className="login-header">
          <div className="login-logo" style={{ color: 'var(--primary-medium)', display: 'flex', justifyContent: 'center' }}>
            <BrandLogo size={46} />
          </div>
          <h1 className="login-title">StudySphere</h1>
          <p className="login-subtitle">College Student &amp; Academic Mentorship Portal</p>
          <span
            style={{
              display: 'inline-block',
              marginTop: '8px',
              fontSize: '0.75rem',
              padding: '3px 10px',
              borderRadius: '12px',
              fontWeight: '600',
              backgroundColor: isSupabaseConfigured ? '#dcfce7' : '#eff6ff',
              color: isSupabaseConfigured ? '#15803d' : '#1d4ed8',
            }}
          >
            {isSupabaseConfigured ? '🟢 Connected to Supabase Auth' : '🔵 Local Demo Mode Active'}
          </span>
        </header>

        {/* Role Tabs */}
        <div className="role-tabs">
          {['Student', 'Mentor', 'Parent'].map((role) => (
            <button
              key={role}
              type="button"
              className={`role-tab ${selectedRole === role ? 'active' : ''}`}
              onClick={() => {
                setSelectedRole(role);
                setEmail('');
                setPassword('');
                setErrors({});
                setErrorMessage('');
              }}
            >
              {role}
            </button>
          ))}
        </div>

        {/* Global error */}
        {errorMessage && <div className="error-message">{errorMessage}</div>}

        {/* Login Form */}
        <form onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label className="form-label" htmlFor="user-email">
              {selectedRole} College Email
            </label>
            <input
              id="user-email"
              type="email"
              className="form-input"
              placeholder={`Enter your ${selectedRole.toLowerCase()} email (e.g. name@studysphere.edu)`}
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setErrors((err) => ({ ...err, email: '' }));
              }}
            />
            {errors.email && (
              <div className="error-message" style={{ marginTop: '6px', marginBottom: 0 }}>
                {errors.email}
              </div>
            )}
          </div>

          <div className="form-group">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <label className="form-label" htmlFor="user-password" style={{ marginBottom: '6px' }}>
                Password
              </label>
              <Link
                to="/forgot-password"
                style={{ fontSize: '0.82rem', color: 'var(--primary-medium)', fontWeight: '600', textDecoration: 'none', marginBottom: '6px' }}
              >
                Forgot Password?
              </Link>
            </div>
            <input
              id="user-password"
              type="password"
              className="form-input"
              placeholder="Enter your account password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setErrors((err) => ({ ...err, password: '' }));
              }}
            />
            {errors.password && (
              <div className="error-message" style={{ marginTop: '6px', marginBottom: 0 }}>
                {errors.password}
              </div>
            )}
          </div>

          <button
            type="submit"
            className="btn-primary"
            style={{ width: '100%', marginTop: '8px' }}
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Signing In...' : `Sign In as ${selectedRole}`}
          </button>
        </form>

        <div style={{ textAlign: 'center', marginTop: '20px', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
          Don't have an account?{' '}
          <Link to="/signup" style={{ color: 'var(--primary-dark)', fontWeight: '600', textDecoration: 'none' }}>
            Sign Up
          </Link>
        </div>
      </div>
    </div>
  );
}

export default LoginPage;
