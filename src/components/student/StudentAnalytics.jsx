import React from 'react';
import { useData } from '../../context/DataContext';
import { SimpleBarChart, SimpleTrendChart } from '../common/SimpleCharts';
import ProgressBar from '../common/ProgressBar';

/**
 * StudentAnalytics Component
 * Displays subject-wise marks chart, strong & weak subjects,
 * attendance & quiz performance, semester-wise comparison, and improvement trends.
 */
function StudentAnalytics() {
  const {
    studentMarks,
    semesterHistory,
    attendanceSummary,
    subjectAttendance,
    quizSubmissions,
    quizzes,
  } = useData();

  // Compute strong & weak subjects
  const sortedMarks = [...studentMarks].sort((a, b) => b.obtained - a.obtained);
  const strongSubjects = sortedMarks.filter((m) => m.obtained >= 88);
  const weakSubjects = sortedMarks.filter((m) => m.obtained < 88);

  const avgMarks = studentMarks.length
    ? (studentMarks.reduce((acc, m) => acc + (m.obtained / m.total) * 100, 0) / studentMarks.length).toFixed(1)
    : '0.0';

  const avgQuizPercent = quizSubmissions.length
    ? Math.round(quizSubmissions.reduce((acc, q) => acc + q.percentage, 0) / quizSubmissions.length)
    : 0;

  // Improvement calculation from Sem 1 to Sem 6
  const firstSem = semesterHistory[0];
  const latestSem = semesterHistory[semesterHistory.length - 1];
  const sgpaGain = firstSem && latestSem ? (latestSem.sgpa - firstSem.sgpa).toFixed(2) : '0.00';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Header Banner */}
      <div className="card" style={{ backgroundColor: 'var(--accent-cream)', borderLeft: '5px solid var(--primary-medium)' }}>
        <h2 style={{ color: 'var(--primary-dark)', margin: 0, fontSize: '1.6rem' }}>
          📈 Academic Performance Analytics
        </h2>
        <p style={{ color: 'var(--text-secondary)', marginTop: '4px', fontSize: '0.95rem' }}>
          Visual breakdown of your subject-wise marks, quiz accuracy, attendance compliance, and semester-over-semester improvement.
        </p>
      </div>

      {/* Top KPI Cards */}
      <div className="dashboard-grid">
        <div className="card" style={{ borderTop: '4px solid #2563eb' }}>
          <div className="stat-card-lbl">📚 Marks Average</div>
          <div className="stat-card-val">{avgMarks}%</div>
          <p style={{ margin: '6px 0 0 0', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            Across {studentMarks.length} semester subjects
          </p>
        </div>

        <div className="card" style={{ borderTop: '4px solid #10b981' }}>
          <div className="stat-card-lbl">📝 Quiz Performance</div>
          <div className="stat-card-val">{avgQuizPercent}%</div>
          <p style={{ margin: '6px 0 0 0', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            {quizSubmissions.length} of {quizzes.length} quizzes attempted
          </p>
        </div>

        <div className="card" style={{ borderTop: '4px solid #f59e0b' }}>
          <div className="stat-card-lbl">📅 Overall Attendance</div>
          <div className="stat-card-val" style={{ color: attendanceSummary.overallPercentage < 75 ? '#dc2626' : undefined }}>
            {attendanceSummary.overallPercentage}%
          </div>
          <p style={{ margin: '6px 0 0 0', fontSize: '0.8rem', color: attendanceSummary.overallPercentage < 75 ? '#dc2626' : 'var(--text-muted)' }}>
            {attendanceSummary.overallPercentage < 75 ? 'Below 75% requirement' : 'Above 75% requirement'}
          </p>
        </div>

        <div className="card" style={{ borderTop: '4px solid #8b5cf6' }}>
          <div className="stat-card-lbl">🚀 Improvement Trend</div>
          <div className="stat-card-val">+{sgpaGain} SGPA</div>
          <p style={{ margin: '6px 0 0 0', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            Growth from {firstSem?.semester} ({firstSem?.sgpa}) to {latestSem?.semester} ({latestSem?.sgpa})
          </p>
        </div>
      </div>

      {/* Charts Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px' }}>
        <SimpleBarChart
          title="📊 Subject-Wise Marks Performance"
          subtitle="Current semester marks out of 100"
          items={studentMarks.map((m) => ({
            label: m.subject,
            value: m.obtained,
            maxValue: m.total,
          }))}
          unit="%"
        />

        <SimpleTrendChart
          title="📈 Semester-Wise Improvement Trend"
          subtitle="Percentage progression from Semester 1 to Semester 6"
          points={semesterHistory.map((s) => ({
            label: s.semester,
            value: s.percentage,
          }))}
          unit="%"
        />
      </div>

      {/* Strong vs Weak Subjects */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px' }}>
        <div className="card" style={{ borderLeft: '5px solid #16a34a' }}>
          <h3 style={{ color: '#15803d', marginBottom: '12px' }}>🌟 Strong Subjects (88%+)</h3>
          {strongSubjects.length === 0 ? (
            <p style={{ color: 'var(--text-muted)' }}>Keep working toward 88%+ scores!</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {strongSubjects.map((sub) => (
                <div key={sub.id} style={{ padding: '10px 12px', backgroundColor: '#f0fdf4', borderRadius: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontWeight: '600', color: 'var(--primary-dark)' }}>{sub.subject}</span>
                  <span className="badge badge-excellent">{sub.obtained}/{sub.total}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card" style={{ borderLeft: '5px solid #f59e0b' }}>
          <h3 style={{ color: '#b45309', marginBottom: '12px' }}>🎯 Focus / Improvement Subjects</h3>
          {weakSubjects.length === 0 ? (
            <p style={{ color: '#15803d' }}>Great job! All subjects are above 88%.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {weakSubjects.map((sub) => (
                <div key={sub.id} style={{ padding: '10px 12px', backgroundColor: '#fffbeb', borderRadius: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <div style={{ fontWeight: '600', color: 'var(--primary-dark)' }}>{sub.subject}</div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>Recommended: Extra weekly practice</div>
                  </div>
                  <span className="badge badge-ontrack">{sub.obtained}/{sub.total}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Attendance & Semester Comparison Table */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px' }}>
        <div className="card">
          <h3 style={{ color: 'var(--primary-dark)', marginBottom: '14px' }}>📅 Subject-Wise Attendance Overview</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {subjectAttendance.map((sub) => (
              <div key={sub.id}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem', fontWeight: '600' }}>
                  <span>{sub.subject}</span>
                  <span style={{ color: sub.percentage < 75 ? '#dc2626' : '#16a34a' }}>{sub.percentage}%</span>
                </div>
                <ProgressBar percentage={sub.percentage} height="8px" />
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <h3 style={{ color: 'var(--primary-dark)', marginBottom: '14px' }}>🎓 Semester-Wise Comparison</h3>
          <div className="table-container">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Semester</th>
                  <th>SGPA</th>
                  <th>Percentage</th>
                  <th>Credits</th>
                </tr>
              </thead>
              <tbody>
                {semesterHistory.map((row) => (
                  <tr key={row.semester}>
                    <td><strong>{row.semester}</strong></td>
                    <td>{row.sgpa.toFixed(2)}</td>
                    <td>{row.percentage}%</td>
                    <td>{row.credits}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

export default StudentAnalytics;
