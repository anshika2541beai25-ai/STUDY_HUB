import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import MarksSummary from '../marks/MarksSummary';
import MarksTable from '../marks/MarksTable';
import SubjectMarkCard from '../marks/SubjectMarkCard';
import { SimpleBarChart, SimpleTrendChart } from '../common/SimpleCharts';
import { NoLinkedChildNotice } from './LinkedChildCard';

/**
 * ParentMarks Component (Child's Marks & Academic Progress Reports)
 * Read-only view displaying subject-wise marks, semester-wise reports,
 * strong & weak subjects, performance charts, and improvement trends.
 */
function ParentMarks() {
  const { linkedStudent } = useAuth();
  const { studentMarks, semesterHistory } = useData();

  if (!linkedStudent) {
    return <NoLinkedChildNotice />;
  }

  const childName = linkedStudent.fullName;

  const totalObtained = studentMarks.reduce((acc, item) => acc + item.obtained, 0);
  const grandTotal = studentMarks.reduce((acc, item) => acc + item.total, 0);
  const overallPercentage = grandTotal > 0 ? ((totalObtained / grandTotal) * 100).toFixed(1) : '0.0';

  const strongSubjects = studentMarks.filter((m) => m.obtained >= 88);
  const weakSubjects = studentMarks.filter((m) => m.obtained < 88);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Header Banner */}
      <div className="card" style={{ backgroundColor: 'var(--accent-cream)', borderLeft: '5px solid var(--primary-medium)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
          <div>
            <h2>📊 {childName}'s Academic Progress Reports</h2>
            <p style={{ color: 'var(--text-secondary)', marginTop: '4px' }}>
              Subject-wise marks, semester-wise progress reports, and performance charts.
            </p>
          </div>
          <span className="badge badge-ontrack" style={{ padding: '6px 14px' }}>
            🔒 Read-Only Parent Access
          </span>
        </div>
      </div>

      {/* Parent Encouragement Card */}
      <div className="card" style={{ backgroundColor: '#d8f3dc', borderLeft: '5px solid var(--primary-medium)' }}>
        <p style={{ color: 'var(--primary-dark)', fontSize: '1rem', fontWeight: '600', margin: 0 }}>
          🌟 "{childName} is performing strongly overall, with an average score of {overallPercentage}% across {studentMarks.length} subjects."
        </p>
      </div>

      {/* Reusable Marks Summary */}
      <MarksSummary
        totalObtained={totalObtained}
        grandTotal={grandTotal}
        overallPercentage={overallPercentage}
        overallGrade="A+"
        rank={4}
      />

      {/* Charts Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px' }}>
        <SimpleBarChart
          title="📚 Subject-Wise Performance"
          subtitle="Current semester marks out of 100"
          items={studentMarks.map((m) => ({
            label: m.subject,
            value: m.obtained,
            maxValue: m.total,
          }))}
        />
        <SimpleTrendChart
          title="📈 Semester-Wise Academic Improvement"
          subtitle="Semester 1 to Semester 6 percentage trend"
          points={semesterHistory.map((s) => ({
            label: s.semester,
            value: s.percentage,
          }))}
        />
      </div>

      {/* Strong & Weak Subjects */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px' }}>
        <div className="card" style={{ borderLeft: '5px solid #16a34a' }}>
          <h3 style={{ color: '#15803d', marginBottom: '10px' }}>🌟 Strong Subjects</h3>
          <ul style={{ margin: '0 0 0 18px', color: '#166534', lineHeight: 1.8 }}>
            {strongSubjects.map((s) => (
              <li key={s.id}><strong>{s.subject}</strong> — {s.obtained}/{s.total}</li>
            ))}
          </ul>
        </div>
        <div className="card" style={{ borderLeft: '5px solid #f59e0b' }}>
          <h3 style={{ color: '#b45309', marginBottom: '10px' }}>🎯 Areas for Further Improvement</h3>
          <ul style={{ margin: '0 0 0 18px', color: '#92400e', lineHeight: 1.8 }}>
            {weakSubjects.length === 0 ? (
              <li>All subjects scoring 88% or higher!</li>
            ) : (
              weakSubjects.map((s) => (
                <li key={s.id}><strong>{s.subject}</strong> — {s.obtained}/{s.total}</li>
              ))
            )}
          </ul>
        </div>
      </div>

      {/* Semester-Wise Reports Table */}
      <div className="card">
        <h3 style={{ color: 'var(--primary-dark)', marginBottom: '14px' }}>🎓 Semester-Wise SGPA &amp; Result History</h3>
        <div className="table-container">
          <table className="custom-table">
            <thead>
              <tr>
                <th>Semester</th>
                <th>SGPA (out of 10)</th>
                <th>Percentage</th>
                <th>Credits Earned</th>
              </tr>
            </thead>
            <tbody>
              {semesterHistory.map((sem) => (
                <tr key={sem.semester}>
                  <td><strong>{sem.semester}</strong></td>
                  <td>{sem.sgpa.toFixed(2)}</td>
                  <td>{sem.percentage}%</td>
                  <td>{sem.credits}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Subject-Wise Marks Listing */}
      <div className="card">
        <h3 style={{ color: 'var(--primary-dark)', marginBottom: '16px' }}>📚 Detailed Subject Breakdown</h3>

        {studentMarks.length === 0 ? (
          <p style={{ color: 'var(--text-muted)' }}>No academic marks have been recorded yet for {childName}.</p>
        ) : (
          <>
            <div className="desktop-view">
              <MarksTable marksList={studentMarks} />
            </div>

            <div className="mobile-view" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {studentMarks.map((mark) => (
                <SubjectMarkCard key={mark.id} subjectData={mark} />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default ParentMarks;
