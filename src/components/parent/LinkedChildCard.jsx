import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import Toast from '../common/Toast';

/**
 * LinkedChildCard / NoLinkedChildBanner
 * -------------------------------------------------------------
 * Displays the linked child's Student ID, Name, Department, and Semester,
 * handles the "No child linked" empty state, and provides a password-verified
 * form for correcting an incorrectly linked Student ID.
 */
export function NoLinkedChildNotice() {
  const { relinkParentStudent } = useAuth();
  const [studentIdInput, setStudentIdInput] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleInitialLink = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSubmitting(true);
    try {
      const res = await relinkParentStudent({
        newStudentId: studentIdInput,
        requirePassword: false,
      });
      if (!res.ok) {
        setError(res.message);
      } else {
        setSuccess(res.message);
        setStudentIdInput('');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="card" style={{ border: '2px solid #f59e0b', backgroundColor: '#fffbeb' }}>
      <h3 style={{ margin: '0 0 8px 0', color: '#92400e' }}>
        ⚠️ No Child Student Account Linked
      </h3>
      <p style={{ margin: '0 0 16px 0', color: '#78350f', fontSize: '0.94rem' }}>
        Your parent account is not currently linked to any student. Enter your child's verified Student ID below to view their marks, attendance, assignments, and timetable.
      </p>

      {error && <div className="error-message">{error}</div>}
      {success && <div className="success-message">{success}</div>}

      <form onSubmit={handleInitialLink} style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'end' }}>
        <div style={{ flex: 1, minWidth: '220px' }}>
          <label className="form-label" htmlFor="link-child-id">Child's Student ID</label>
          <input
            id="link-child-id"
            type="text"
            className="form-input"
            placeholder="e.g. STU2026"
            value={studentIdInput}
            onChange={(e) => setStudentIdInput(e.target.value)}
          />
        </div>
        <button type="submit" className="btn-primary" style={{ width: 'auto' }} disabled={submitting}>
          {submitting ? 'Verifying...' : '🔗 Link Child Account'}
        </button>
      </form>
    </div>
  );
}

export function LinkedChildManager() {
  const { linkedStudent, relinkParentStudent } = useAuth();
  const [isEditingLink, setIsEditingLink] = useState(false);
  const [newStudentId, setNewStudentId] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [error, setError] = useState('');
  const [toast, setToast] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const handleRelink = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await relinkParentStudent({
        newStudentId,
        currentPassword,
        requirePassword: true,
      });
      if (!res.ok) {
        setError(res.message);
      } else {
        setToast({ message: res.message, type: 'success' });
        setIsEditingLink(false);
        setNewStudentId('');
        setCurrentPassword('');
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (!linkedStudent) {
    return <NoLinkedChildNotice />;
  }

  return (
    <section className="card" style={{ borderLeft: '5px solid var(--primary-medium)' }}>
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h3 style={{ margin: '0 0 6px 0', color: 'var(--primary-dark)' }}>
            🔗 Linked Student Account
          </h3>
          <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
            <strong>{linkedStudent.fullName}</strong> · Student ID: <strong>{linkedStudent.studentId}</strong> · {linkedStudent.department} ({linkedStudent.semester})
          </p>
        </div>
        <button
          type="button"
          className="btn-secondary"
          onClick={() => {
            setIsEditingLink(!isEditingLink);
            setError('');
          }}
        >
          {isEditingLink ? 'Cancel' : '🔄 Correct / Change Linked Student ID'}
        </button>
      </div>

      {isEditingLink && (
        <form onSubmit={handleRelink} style={{ marginTop: '16px', paddingTop: '16px', borderTop: '1px solid var(--border-color)' }}>
          <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', marginBottom: '12px' }}>
            For security, confirm your parent account password and enter the new valid Student ID to update your child link.
          </p>
          {error && <div className="error-message">{error}</div>}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '12px', alignItems: 'end' }}>
            <div>
              <label className="form-label" htmlFor="relink-student-id">New Child's Student ID</label>
              <input
                id="relink-student-id"
                type="text"
                className="form-input"
                placeholder="e.g. STU2027"
                value={newStudentId}
                onChange={(e) => setNewStudentId(e.target.value)}
              />
            </div>
            <div>
              <label className="form-label" htmlFor="relink-password">Confirm Parent Password</label>
              <input
                id="relink-password"
                type="password"
                className="form-input"
                placeholder="Enter your password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
              />
            </div>
            <button type="submit" className="btn-primary" style={{ width: 'auto' }} disabled={submitting}>
              {submitting ? 'Verifying...' : 'Verify & Update Link'}
            </button>
          </div>
        </form>
      )}
    </section>
  );
}
