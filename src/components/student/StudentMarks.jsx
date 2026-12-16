import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useData } from '../../context/DataContext';
import MarksSummary from '../marks/MarksSummary';
import MarksTable from '../marks/MarksTable';
import SubjectMarkCard from '../marks/SubjectMarkCard';
import { SimpleBarChart } from '../common/SimpleCharts';
import { MarksIcon } from '../common/Icons';

function StudentMarks() {
  const { studentMarks } = useData();
  const [selectedFilter, setSelectedFilter] = useState('All Subjects');

  const filteredMarks =
    selectedFilter === 'All Subjects'
      ? studentMarks
      : studentMarks.filter((item) => item.subject === selectedFilter);

  const totalObtained = studentMarks.reduce((acc, item) => acc + item.obtained, 0);
  const grandTotal = studentMarks.reduce((acc, item) => acc + item.total, 0);
  const overallPercentage = grandTotal > 0 ? ((totalObtained / grandTotal) * 100).toFixed(1) : '0.0';

  const bestSubject = [...studentMarks].sort((a, b) => b.obtained - a.obtained)[0];
  const lowestSubject = [...studentMarks].sort((a, b) => a.obtained - b.obtained)[0];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Header Banner */}
      <div className="card" style={{ backgroundColor: 'var(--accent-cream)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ color: 'var(--primary-medium)', display: 'flex', alignItems: 'center' }}>
              <MarksIcon size={28} />
            </div>
            <div>
              <h2 style={{ color: 'var(--primary-dark)', margin: 0, fontSize: '1.6rem' }}>
                Semester Evaluation &amp; Course Marks
              </h2>
              <p style={{ color: 'var(--text-secondary)', marginTop: '4px', fontSize: '0.95rem' }}>
                Detailed breakdown of your semester evaluation scores, percentages, and course grades.
              </p>
            </div>
          </div>
          <Link to="/student/analytics" className="btn-primary" style={{ width: 'auto', textDecoration: 'none', fontSize: '0.88rem' }}>
            📈 Full Performance Analytics →
          </Link>
        </div>
      </div>

      <MarksSummary
        totalObtained={totalObtained}
        grandTotal={grandTotal}
        overallPercentage={overallPercentage}
        overallGrade="Outstanding (A+)"
        rank={4}
      />

      {/* Performance Insight Card */}
      {bestSubject && lowestSubject && (
        <div className="card" style={{ borderLeft: '5px solid var(--primary-medium)' }}>
          <h3 style={{ color: 'var(--primary-dark)', marginBottom: '6px' }}>💡 Performance Insight</h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
            Your strongest course is <strong>{bestSubject.subject} ({bestSubject.obtained}/{bestSubject.total})</strong>.
            Keep practicing exercises in <strong>{lowestSubject.subject} ({lowestSubject.obtained}/{lowestSubject.total})</strong> to boost your cumulative semester score.
          </p>
        </div>
      )}

      {/* Subject-Wise Bar Chart */}
      <SimpleBarChart
        title="📊 Subject-Wise Marks Chart"
        subtitle="Visual comparison across enrolled subjects"
        items={studentMarks.map((m) => ({
          label: m.subject,
          value: m.obtained,
          maxValue: m.total,
        }))}
        unit="%"
      />

      {/* Filter & Marks Table */}
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '16px' }}>
          <h3 style={{ color: 'var(--primary-dark)', margin: 0 }}>📋 Subject-Wise Marks Breakdown</h3>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <label htmlFor="subject-filter" style={{ fontWeight: '600', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
              Filter Course:
            </label>
            <select
              id="subject-filter"
              className="form-select"
              value={selectedFilter}
              onChange={(e) => setSelectedFilter(e.target.value)}
              style={{ width: 'auto', minWidth: '180px', padding: '6px 12px' }}
            >
              <option value="All Subjects">All Courses</option>
              {studentMarks.map((m) => (
                <option key={m.id} value={m.subject}>{m.subject}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="desktop-view">
          <MarksTable marksList={filteredMarks} />
        </div>

        <div className="mobile-view" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {filteredMarks.map((m) => (
            <SubjectMarkCard key={m.id} subjectData={m} />
          ))}
        </div>
      </div>
    </div>
  );
}

export default StudentMarks;
