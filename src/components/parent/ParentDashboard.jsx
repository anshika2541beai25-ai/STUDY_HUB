import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { NoLinkedChildNotice } from './LinkedChildCard';

function ParentDashboard({ user }) {
  const { linkedStudent } = useAuth();
  const {
    studentDossier,
    attendanceSummary,
    disciplineRecords,
    mentorFeedback,
    studentMarks,
    assignments,
    assignmentSubmissions,
    feeRecords,
    leaveRequests,
    timetable,
    examSchedules,
    notifications,
    lastSyncedAt,
    syncChildData,
  } = useData();

  if (!linkedStudent) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
        <section className="card" style={{ backgroundColor: 'var(--accent-cream)', borderLeft: '5px solid var(--primary-medium)' }}>
          <h2 style={{ color: 'var(--primary-dark)', margin: 0, fontSize: '1.6rem' }}>
            👨‍👩‍👦 Parent Academic &amp; Conduct Monitoring Portal
          </h2>
          <p style={{ color: 'var(--text-secondary)', marginTop: '4px', fontSize: '0.95rem' }}>
            Logged in as: <strong>{user?.name || 'Parent'}</strong>
          </p>
        </section>
        <NoLinkedChildNotice />
      </div>
    );
  }

  const mentor = studentDossier.mentor;
  const activeUMC = disciplineRecords.find((r) => r.currentStatus === 'Active Penalty Imposed');

  const isLowAttendance = attendanceSummary.overallPercentage < attendanceSummary.minimumRequired;
  const avgMarks = studentMarks.length
    ? (studentMarks.reduce((a, m) => a + (m.obtained / m.total) * 100, 0) / studentMarks.length).toFixed(1)
    : '0.0';
  const pendingAssignments = assignments.filter(
    (a) => !assignmentSubmissions.some((s) => s.assignmentId === a.id && s.studentId === linkedStudent.studentId)
  ).length;
  const pendingFeeAmount = feeRecords.reduce((acc, f) => acc + (f.totalAmount - f.paidAmount), 0);
  const unreadNotifs = notifications.filter(
    (n) => !n.isRead && (n.targetRole === 'Parent' || n.targetRole === 'All')
  ).length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Parent Welcome Header */}
      <section className="card" style={{ backgroundColor: 'var(--accent-cream)', borderLeft: '5px solid var(--primary-medium)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '14px' }}>
          <div>
            <h2 style={{ color: 'var(--primary-dark)', margin: 0, fontSize: '1.6rem' }}>
              👨‍👩‍👦 Parent Academic &amp; Conduct Monitoring Portal
            </h2>
            <p style={{ color: 'var(--text-secondary)', marginTop: '4px', fontSize: '0.95rem' }}>
              Logged in as: <strong>{user?.name}</strong> · Linked Child: <strong>{linkedStudent.fullName}</strong> (ID: <strong>{linkedStudent.studentId}</strong>)
            </p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
            <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
              Synced: {lastSyncedAt}
            </span>
            <button type="button" className="btn-secondary" style={{ padding: '6px 12px', fontSize: '0.82rem' }} onClick={syncChildData}>
              🔄 Refresh Sync
            </button>
            <span className="badge badge-ontrack" style={{ padding: '8px 14px', fontSize: '0.82rem' }}>
              🔒 Read-Only Parent View
            </span>
          </div>
        </div>
      </section>

      {/* High-Priority Parental Alerts */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
        {isLowAttendance && (
          <div
            className="card"
            style={{
              backgroundColor: '#fff1f2',
              border: '2px solid #f43f5e',
              padding: '18px 20px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '14px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
              <div style={{ fontSize: '2rem' }}>⚠️</div>
              <div>
                <h4 style={{ margin: '0 0 4px 0', color: '#9f1239', fontSize: '1.1rem' }}>
                  Critical Attendance Shortage ({attendanceSummary.overallPercentage}% vs 75% Cutoff)
                </h4>
                <p style={{ margin: 0, fontSize: '0.88rem', color: '#881337' }}>
                  {linkedStudent.fullName} is currently below the 75% mandatory university attendance cutoff.
                </p>
              </div>
            </div>
            <Link
              to="/parent/attendance"
              className="btn-primary"
              style={{ width: 'auto', background: '#e11d48', fontSize: '0.85rem', textDecoration: 'none' }}
            >
              📅 View Class Attendance →
            </Link>
          </div>
        )}

        {activeUMC && (
          <div
            className="card"
            style={{
              backgroundColor: '#fef2f2',
              border: '2px solid #ef4444',
              padding: '18px 20px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '14px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
              <div style={{ fontSize: '2rem' }}>⚖️</div>
              <div>
                <h4 style={{ margin: '0 0 4px 0', color: '#991b1b', fontSize: '1.1rem' }}>
                  Active Disciplinary / UMC Penalty on Record ({activeUMC.id})
                </h4>
                <p style={{ margin: 0, fontSize: '0.88rem', color: '#7f1d1d' }}>
                  Action taken: {activeUMC.actionTaken}
                </p>
              </div>
            </div>
            <Link
              to="/parent/discipline"
              className="btn-primary"
              style={{ width: 'auto', background: '#dc2626', fontSize: '0.85rem', textDecoration: 'none' }}
            >
              ⚖️ View UMC Details →
            </Link>
          </div>
        )}
      </div>

      {/* Linked Child Profile Summary Card */}
      <section className="card">
        <h3 style={{ color: 'var(--primary-dark)', marginBottom: '14px', fontSize: '1.25rem' }}>
          🧒 Linked Child Profile &amp; Enrollment Summary
        </h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '16px', fontSize: '0.92rem' }}>
          <div><strong>Child Name:</strong> {linkedStudent.fullName}</div>
          <div><strong>Student ID:</strong> {linkedStudent.studentId}</div>
          <div><strong>Department:</strong> {linkedStudent.department}</div>
          <div><strong>Semester:</strong> {linkedStudent.semester}</div>
          <div><strong>Attendance:</strong> <span style={{ fontWeight: '700', color: isLowAttendance ? '#dc2626' : '#16a34a' }}>{attendanceSummary.overallPercentage}%</span></div>
          <div><strong>Marks Average:</strong> <span className="badge badge-excellent">{avgMarks}%</span></div>
          <div><strong>Batch Mentor:</strong> {mentor.name}</div>
          <div><strong>Unread Alerts:</strong> {unreadNotifs} Notification(s)</div>
        </div>
      </section>

      {/* Portal Navigation Hub */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '18px' }}>
        <Link to="/parent/marks" style={{ textDecoration: 'none' }}>
          <div className="card" style={{ height: '100%', borderTop: '4px solid var(--primary-medium)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '1.6rem' }}>📊</span>
              <span className="badge badge-excellent">{avgMarks}% Avg</span>
            </div>
            <h4 style={{ margin: '10px 0 4px 0', color: 'var(--primary-dark)' }}>Marks &amp; Progress</h4>
            <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
              Subject-wise marks, semester reports, and improvement charts.
            </p>
          </div>
        </Link>

        <Link to="/parent/attendance" style={{ textDecoration: 'none' }}>
          <div className="card" style={{ height: '100%', borderTop: '4px solid #ea580c' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '1.6rem' }}>📅</span>
              <span className={`badge ${isLowAttendance ? 'badge-needs-support' : 'badge-excellent'}`}>
                {attendanceSummary.overallPercentage}%
              </span>
            </div>
            <h4 style={{ margin: '10px 0 4px 0', color: 'var(--primary-dark)' }}>Attendance &amp; Classes</h4>
            <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
              Subject-wise attendance and daily class roll-call logs.
            </p>
          </div>
        </Link>

        <Link to="/parent/assignments" style={{ textDecoration: 'none' }}>
          <div className="card" style={{ height: '100%', borderTop: '4px solid #f59e0b' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '1.6rem' }}>📑</span>
              <span className="badge badge-ontrack">{pendingAssignments} Pending</span>
            </div>
            <h4 style={{ margin: '10px 0 4px 0', color: 'var(--primary-dark)' }}>Homework &amp; Assignments</h4>
            <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
              Track deadlines, submission status, and mentor remarks.
            </p>
          </div>
        </Link>

        <Link to="/parent/fees" style={{ textDecoration: 'none' }}>
          <div className="card" style={{ height: '100%', borderTop: '4px solid #16a34a' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '1.6rem' }}>💳</span>
              <span className="badge badge-needs-support">₹{pendingFeeAmount.toLocaleString('en-IN')} Due</span>
            </div>
            <h4 style={{ margin: '10px 0 4px 0', color: 'var(--primary-dark)' }}>Fee Management</h4>
            <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
              View fee ledger, payment history, and download receipts.
            </p>
          </div>
        </Link>

        <Link to="/parent/leave" style={{ textDecoration: 'none' }}>
          <div className="card" style={{ height: '100%', borderTop: '4px solid #8b5cf6' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '1.6rem' }}>📝</span>
              <span className="badge badge-ontrack">{leaveRequests.length} Requests</span>
            </div>
            <h4 style={{ margin: '10px 0 4px 0', color: 'var(--primary-dark)' }}>Leave Requests</h4>
            <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
              Submit leave applications and check approval status.
            </p>
          </div>
        </Link>

        <Link to="/parent/timetable" style={{ textDecoration: 'none' }}>
          <div className="card" style={{ height: '100%', borderTop: '4px solid #0284c7' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '1.6rem' }}>🕒</span>
              <span className="badge badge-ontrack">{timetable.length} Classes · {examSchedules.length} Exams</span>
            </div>
            <h4 style={{ margin: '10px 0 4px 0', color: 'var(--primary-dark)' }}>Timetable &amp; Exams</h4>
            <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
              Weekly class timings and semester examination dates.
            </p>
          </div>
        </Link>

        <Link to="/parent/profile" style={{ textDecoration: 'none' }}>
          <div className="card" style={{ height: '100%', borderTop: '4px solid #0f172a' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '1.6rem' }}>👤</span>
              <span className="badge badge-ontrack">Link &amp; Dossier</span>
            </div>
            <h4 style={{ margin: '10px 0 4px 0', color: 'var(--primary-dark)' }}>Student Details &amp; Linking</h4>
            <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
              Manage linked child account, clearances, and password.
            </p>
          </div>
        </Link>
      </div>

      {/* Mentor Guidance Notes (Read-Only Feed) */}
      <section className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '8px' }}>
          <h3 style={{ color: 'var(--primary-dark)', margin: 0, fontSize: '1.25rem' }}>
            👨‍🏫 Faculty Mentor Academic Guidance &amp; Observations
          </h3>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Read-only feed from College Faculty</span>
        </div>

        <div className="notes-grid">
          {mentorFeedback.map((note) => (
            <article key={note.id} className="note-card" style={{ borderLeft: '4px solid var(--primary-medium)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h4 className="note-card-title" style={{ margin: 0, fontSize: '1rem', color: 'var(--primary-dark)' }}>
                  📚 {note.subject}
                </h4>
                <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>📅 {note.date}</span>
              </div>
              <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '4px', fontWeight: '500' }}>
                Mentor: {note.mentorName || 'Dr. Ramesh Verma'}
              </div>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-primary)', marginTop: '8px', lineHeight: '1.5', fontStyle: 'italic', backgroundColor: 'var(--accent-cream)', padding: '10px 12px', borderRadius: '6px' }}>
                "{note.text}"
              </p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}

export default ParentDashboard;
