import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { NoLinkedChildNotice } from './LinkedChildCard';

/**
 * ParentAssignments Component
 * Read-only view for parents to track their linked child's assigned homework,
 * deadlines, submission status, mentor marks, and feedback.
 */
function ParentAssignments() {
  const { linkedStudent } = useAuth();
  const { assignments, assignmentSubmissions } = useData();
  const [filter, setFilter] = useState('All');

  if (!linkedStudent) {
    return <NoLinkedChildNotice />;
  }

  const childName = linkedStudent.fullName;
  const childId = linkedStudent.studentId;

  const getSubmission = (assignmentId) =>
    assignmentSubmissions.find(
      (s) => s.assignmentId === assignmentId && s.studentId === childId
    );

  const visible = assignments.filter((a) => {
    const sub = getSubmission(a.id);
    if (filter === 'Pending') return !sub;
    if (filter === 'Completed') return Boolean(sub);
    return true;
  });

  const pendingCount = assignments.filter((a) => !getSubmission(a.id)).length;
  const completedCount = assignments.filter((a) => Boolean(getSubmission(a.id))).length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div className="card" style={{ backgroundColor: 'var(--accent-cream)', borderLeft: '5px solid var(--primary-medium)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
          <div>
            <h2 style={{ color: 'var(--primary-dark)', margin: 0, fontSize: '1.6rem' }}>
              📑 {childName}'s Assignments &amp; Homework Tracking
            </h2>
            <p style={{ color: 'var(--text-secondary)', marginTop: '4px', fontSize: '0.95rem' }}>
              Student ID: <strong>{childId}</strong> · Monitor pending homework, submission dates, and mentor remarks.
            </p>
          </div>
          <span className="badge badge-ontrack">🔒 Read-Only Parent View</span>
        </div>
      </div>

      {/* Stats */}
      <div className="dashboard-grid">
        <div className="card" style={{ borderTop: '4px solid #2563eb' }}>
          <div className="stat-card-lbl">📚 Total Assigned</div>
          <div className="stat-card-val">{assignments.length}</div>
        </div>
        <div className="card" style={{ borderTop: '4px solid #f59e0b' }}>
          <div className="stat-card-lbl">⏳ Pending Homework</div>
          <div className="stat-card-val">{pendingCount}</div>
        </div>
        <div className="card" style={{ borderTop: '4px solid #16a34a' }}>
          <div className="stat-card-lbl">✅ Submitted / Graded</div>
          <div className="stat-card-val">{completedCount}</div>
        </div>
      </div>

      {/* Filter Pills */}
      <div style={{ display: 'flex', gap: '8px' }}>
        {['All', 'Pending', 'Completed'].map((tab) => (
          <button
            key={tab}
            type="button"
            className={filter === tab ? 'btn-primary' : 'btn-secondary'}
            style={{ width: 'auto', padding: '6px 14px', fontSize: '0.85rem' }}
            onClick={() => setFilter(tab)}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Assignment Cards */}
      {visible.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '36px', color: 'var(--text-muted)' }}>
          No assignments match this filter.
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {visible.map((item) => {
            const sub = getSubmission(item.id);
            return (
              <article key={item.id} className="card" style={{ borderLeft: `5px solid ${sub ? '#16a34a' : '#f59e0b'}` }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '10px' }}>
                  <div>
                    <span style={{ fontSize: '0.78rem', fontWeight: '700', padding: '3px 8px', borderRadius: '6px', backgroundColor: 'var(--primary-subtle)', color: 'var(--primary-medium)' }}>
                      {item.subject}
                    </span>
                    <h3 style={{ margin: '8px 0 4px 0', color: 'var(--primary-dark)' }}>{item.title}</h3>
                    <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-secondary)' }}>{item.description}</p>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <span className={`badge ${sub?.status === 'Graded' ? 'badge-excellent' : sub ? 'badge-ontrack' : 'badge-needs-support'}`}>
                      {sub ? sub.status : 'Pending'}
                    </span>
                    <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: '6px' }}>
                      Deadline: <strong>{item.dueDate}</strong>
                    </div>
                  </div>
                </div>

                {sub && (
                  <div style={{ marginTop: '12px', padding: '12px', backgroundColor: '#f8fafc', borderRadius: '8px', border: '1px solid var(--border-color)', fontSize: '0.88rem' }}>
                    <div>📄 File Submitted: <strong>{sub.fileName}</strong> ({sub.submittedAt})</div>
                    {sub.status === 'Graded' && (
                      <div style={{ marginTop: '6px', color: '#15803d', fontWeight: '600' }}>
                        ✅ Marks: {sub.marksObtained} / {item.maxMarks} — Mentor Feedback: "{sub.mentorFeedback}"
                      </div>
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default ParentAssignments;
