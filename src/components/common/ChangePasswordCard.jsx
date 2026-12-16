import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';

/**
 * ChangePasswordCard
 * Reusable Account Security section allowing authenticated users
 * (Student, Mentor, Parent) to update their password.
 */
function ChangePasswordCard() {
  const { currentUser, updateUserPassword } = useAuth();
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (newPassword.length < 6) {
      setError('New password must be at least 6 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSaving(true);
    try {
      const res = await updateUserPassword({ email: currentUser?.email, newPassword });
      if (!res.ok) {
        setError(res.message);
      } else {
        setSuccess(res.message);
        setNewPassword('');
        setConfirmPassword('');
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="card">
      <h3 style={{ color: 'var(--primary-dark)', marginBottom: '6px' }}>🔒 Account Security &amp; Password</h3>
      <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', marginBottom: '16px' }}>
        Change your login password for <strong>{currentUser?.email}</strong>.
      </p>

      {error && <div className="error-message">{error}</div>}
      {success && <div className="success-message">{success}</div>}

      <form onSubmit={handleSubmit} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '14px', alignItems: 'end' }}>
        <div className="form-group" style={{ marginBottom: 0 }}>
          <label className="form-label" htmlFor="sec-new-pass">New Password</label>
          <input
            id="sec-new-pass"
            type="password"
            className="form-input"
            placeholder="Minimum 6 characters"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
          />
        </div>
        <div className="form-group" style={{ marginBottom: 0 }}>
          <label className="form-label" htmlFor="sec-confirm-pass">Confirm Password</label>
          <input
            id="sec-confirm-pass"
            type="password"
            className="form-input"
            placeholder="Re-enter password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
          />
        </div>
        <button type="submit" className="btn-primary" style={{ width: 'auto' }} disabled={saving}>
          {saving ? 'Updating...' : 'Update Password'}
        </button>
      </form>
    </section>
  );
}

export default ChangePasswordCard;
