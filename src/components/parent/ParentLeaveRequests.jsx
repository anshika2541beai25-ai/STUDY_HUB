import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import Toast from '../common/Toast';
import { NoLinkedChildNotice } from './LinkedChildCard';

/**
 * ParentLeaveRequests Component
 * Allows parents to submit leave requests for their linked child with dates & reasons,
 * and tracks approval/rejection status and mentor remarks.
 */
function ParentLeaveRequests({ user = {} }) {
  const { linkedStudent } = useAuth();
  const { leaveRequests, submitLeaveRequest } = useData();
  const [startDate, setStartDate] = useState('2026-12-22');
  const [endDate, setEndDate] = useState('2026-12-23');
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');
  const [toast, setToast] = useState(null);

  if (!linkedStudent) {
    return <NoLinkedChildNotice />;
  }

  const student = {
    fullName: linkedStudent.fullName,
    universityRollNo: linkedStudent.studentId,
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!startDate || !endDate) {
      setError('Please select both start and end dates.');
      return;
    }
    if (endDate < startDate) {
      setError('End date cannot be earlier than start date.');
      return;
    }
    if (reason.trim().length < 10) {
      setError('Please provide a clear leave reason (minimum 10 characters).');
      return;
    }
    setError('');

    const res = await submitLeaveRequest({
      startDate,
      endDate,
      reason: reason.trim(),
      parentName: user?.name || 'Rajesh Sharma',
    });

    if (res.ok) {
      setReason('');
      setToast({ message: 'Leave request submitted for Mentor approval!', type: 'success' });
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      <div className="card" style={{ backgroundColor: 'var(--accent-cream)', borderLeft: '5px solid var(--primary-medium)' }}>
        <h2 style={{ color: 'var(--primary-dark)', margin: 0, fontSize: '1.6rem' }}>
          📝 Leave Request Management
        </h2>
        <p style={{ color: 'var(--text-secondary)', marginTop: '4px', fontSize: '0.95rem' }}>
          Submit absence leave applications for <strong>{student.fullName}</strong> ({student.universityRollNo}) and track approval status.
        </p>
      </div>

      {/* Submit Leave Form */}
      <section className="card">
        <h3 style={{ margin: '0 0 14px 0', color: 'var(--primary-dark)' }}>➕ Submit New Leave Request</h3>
        {error && <div className="error-message">{error}</div>}
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '14px' }}>
            <div>
              <label className="form-label" htmlFor="leave-start">Leave Start Date</label>
              <input id="leave-start" type="date" className="form-input" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
            </div>
            <div>
              <label className="form-label" htmlFor="leave-end">Leave End Date</label>
              <input id="leave-end" type="date" className="form-input" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
            </div>
          </div>

          <div>
            <label className="form-label" htmlFor="leave-reason">Reason for Leave</label>
            <textarea
              id="leave-reason"
              className="form-textarea"
              rows="3"
              placeholder="Explain the medical, family, or official reason for leave..."
              value={reason}
              onChange={(e) => setReason(e.target.value)}
            />
          </div>

          <div>
            <button type="submit" className="btn-primary" style={{ width: 'auto' }}>
              📤 Submit Leave Request
            </button>
          </div>
        </form>
      </section>

      {/* Leave Request History */}
      <section className="card">
        <h3 style={{ margin: '0 0 14px 0', color: 'var(--primary-dark)' }}>
          📋 Leave Request History ({leaveRequests.length})
        </h3>
        {leaveRequests.length === 0 ? (
          <p style={{ color: 'var(--text-muted)' }}>No leave requests submitted yet.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {leaveRequests.map((req) => (
              <div key={req.id} style={{ padding: '14px', borderRadius: '8px', backgroundColor: '#f8fafc', border: '1px solid var(--border-color)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
                  <div>
                    <strong>📅 {req.startDate} to {req.endDate}</strong>
                    <span style={{ marginLeft: '10px', fontSize: '0.8rem', color: 'var(--text-muted)' }}>Submitted: {req.createdAt}</span>
                  </div>
                  <span className={`badge ${req.status === 'Approved' ? 'badge-excellent' : req.status === 'Rejected' ? 'badge-needs-support' : 'badge-ontrack'}`}>
                    {req.status}
                  </span>
                </div>
                <p style={{ margin: '8px 0 0 0', fontSize: '0.9rem', color: 'var(--text-primary)' }}>
                  <strong>Reason:</strong> {req.reason}
                </p>
                {req.mentorRemarks && (
                  <p style={{ margin: '6px 0 0 0', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                    <strong>Mentor Remarks:</strong> {req.mentorRemarks}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default ParentLeaveRequests;
