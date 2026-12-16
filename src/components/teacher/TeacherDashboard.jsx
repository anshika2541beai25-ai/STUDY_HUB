import React from 'react';
import { Link } from 'react-router-dom';
import { useData } from '../../context/DataContext';
import Badge from '../common/Badge';

/**
 * MentorDashboard (TeacherDashboard) Component
 * Live command center showing mentee stats, pending assignment reviews,
 * pending leave requests, mentees needing support, and recent feedback.
 */
function TeacherDashboard({ user }) {
  const {
    studentsProgress,
    mentorFeedback,
    assignments,
    assignmentSubmissions,
    leaveRequests,
    timetable,
  } = useData();

  const totalStudents = studentsProgress.length;
  const avgCompletion = totalStudents
    ? Math.round(studentsProgress.reduce((acc, s) => acc + s.completion, 0) / totalStudents)
    : 0;
  const avgScore = totalStudents
    ? Math.round(studentsProgress.reduce((acc, s) => acc + s.score, 0) / totalStudents)
    : 0;
  const needingSupport = studentsProgress.filter((s) => s.status === 'Needs support' || s.attendance < 75);
  const pendingSubmissions = assignmentSubmissions.filter((s) => s.status !== 'Graded');
  const pendingLeaves = leaveRequests.filter((l) => l.status === 'Pending');

  return (
    <div>
      {/* Welcome Banner */}
      <section className="card" style={{ marginBottom: '24px', backgroundColor: 'var(--accent-cream)', borderLeft: '5px solid var(--primary-medium)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
          <div>
            <h2>👨‍🏫 Welcome, Mentor {user?.name || 'Dr. Ramesh Verma'}</h2>
            <p style={{ color: 'var(--text-secondary)', marginTop: '4px' }}>
              College Academic Mentorship, Assignments, Attendance &amp; Semester Evaluation Overview
            </p>
          </div>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <Link to="/mentor/assignments" className="btn-primary" style={{ width: 'auto', textDecoration: 'none', fontSize: '0.86rem' }}>
              📑 Manage Assignments
            </Link>
            <Link to="/mentor/attendance" className="btn-secondary" style={{ textDecoration: 'none', fontSize: '0.86rem' }}>
              📅 Mark Attendance
            </Link>
          </div>
        </div>
      </section>

      {/* Stat Overview Cards */}
      <div className="dashboard-grid">
        <article className="card">
          <div className="stat-card-lbl">👥 Assigned Mentees</div>
          <div className="stat-card-val">{totalStudents} Undergrads</div>
        </article>

        <article className="card">
          <div className="stat-card-lbl">📈 Coursework Completion</div>
          <div className="stat-card-val">{avgCompletion}%</div>
        </article>

        <article className="card">
          <div className="stat-card-lbl">⭐ Batch Average Score</div>
          <div className="stat-card-val">{avgScore}%</div>
        </article>

        <article className="card">
          <div className="stat-card-lbl">📑 Active Assignments</div>
          <div className="stat-card-val">{assignments.length}</div>
          <p style={{ margin: '4px 0 0 0', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            {pendingSubmissions.length} submission(s) awaiting review
          </p>
        </article>
      </div>

      {/* Quick Action Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '14px', marginBottom: '24px' }}>
        <Link to="/mentor/progress" className="quick-action-card">
          <div className="quick-action-icon" style={{ backgroundColor: '#eff6ff', color: '#2563eb' }}>📊</div>
          <div>
            <div style={{ fontWeight: '700', color: 'var(--primary-dark)' }}>Student Analytics</div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Marks, Quizzes &amp; Trends</div>
          </div>
        </Link>
        <Link to="/mentor/announcements" className="quick-action-card">
          <div className="quick-action-icon" style={{ backgroundColor: '#f0fdf4', color: '#16a34a' }}>📢</div>
          <div>
            <div style={{ fontWeight: '700', color: 'var(--primary-dark)' }}>Announcements</div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Notify Students &amp; Parents</div>
          </div>
        </Link>
        <Link to="/mentor/timetable" className="quick-action-card">
          <div className="quick-action-icon" style={{ backgroundColor: '#faf5ff', color: '#9333ea' }}>🕒</div>
          <div>
            <div style={{ fontWeight: '700', color: 'var(--primary-dark)' }}>Class Timetable</div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{timetable.length} Classes Scheduled</div>
          </div>
        </Link>
        <Link to="/mentor/attendance" className="quick-action-card">
          <div className="quick-action-icon" style={{ backgroundColor: '#fff7ed', color: '#ea580c' }}>📝</div>
          <div>
            <div style={{ fontWeight: '700', color: 'var(--primary-dark)' }}>Leave Requests</div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{pendingLeaves.length} Pending Approval</div>
          </div>
        </Link>
      </div>

      {/* Grid for Needing Support and Recent Notes */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '24px' }}>
        <section className="card">
          <h3 style={{ color: 'var(--primary-dark)', marginBottom: '16px' }}>
            🔴 Mentees Requiring Academic / Attendance Support
          </h3>
          {needingSupport.length === 0 ? (
            <p style={{ color: 'var(--text-muted)' }}>All mentees are performing on track!</p>
          ) : (
            <ul style={{ listStyle: 'none' }}>
              {needingSupport.map((student) => (
                <li
                  key={student.id}
                  style={{
                    padding: '12px',
                    backgroundColor: '#fff5f5',
                    borderRadius: '8px',
                    marginBottom: '10px',
                    borderLeft: '4px solid #c81e1e',
                  }}
                >
                  <div style={{ fontWeight: 'bold' }}>{student.name} (Roll: {student.roll})</div>
                  <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
                    Score: {student.score}% | Attendance: {student.attendance}% | Completion: {student.completion}%
                  </div>
                  <div style={{ marginTop: '6px' }}>
                    <Badge status={student.status} />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="card">
          <h3 style={{ color: 'var(--primary-dark)', marginBottom: '16px' }}>
            💬 Recent Mentorship Feedback &amp; Remarks
          </h3>
          <ul style={{ listStyle: 'none' }}>
            {mentorFeedback.slice(0, 4).map((note) => (
              <li
                key={note.id}
                style={{
                  padding: '12px',
                  backgroundColor: 'var(--accent-cream)',
                  borderRadius: '8px',
                  marginBottom: '10px',
                  border: '1px solid var(--border-color)',
                }}
              >
                <div style={{ fontWeight: 'bold', fontSize: '0.9rem' }}>
                  {note.studentName} — Course: {note.subject}
                </div>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
                  "{note.text}"
                </p>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}

export default TeacherDashboard;
