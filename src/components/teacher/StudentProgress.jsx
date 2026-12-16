import React, { useState, useMemo } from 'react';
import { useData } from '../../context/DataContext';
import Badge from '../common/Badge';
import { SimpleBarChart, SimpleTrendChart } from '../common/SimpleCharts';
import Toast from '../common/Toast';

const PAGE_SIZE = 5;

/**
 * StudentProgress Component (Mentor View + Student Performance Analytics)
 * Features: search, sortable columns, pagination, and interactive per-student
 * academic analytics (subject-wise marks, weak/strong subjects, quiz scores,
 * attendance, performance charts, and marks update).
 */
function StudentProgress() {
  const {
    studentsProgress,
    marksByStudent,
    studentMarks,
    semesterHistory,
    quizSubmissions,
    updateStudentMark,
  } = useData();

  const [search, setSearch] = useState('');
  const [sortKey, setSortKey] = useState('roll');
  const [sortAsc, setSortAsc] = useState(true);
  const [page, setPage] = useState(1);
  const [selectedStudent, setSelectedStudent] = useState(studentsProgress[0] || null);
  const [editSubject, setEditSubject] = useState('Applied Statistics');
  const [editScore, setEditScore] = useState('86');
  const [toast, setToast] = useState(null);

  const handleSort = (key) => {
    if (sortKey === key) {
      setSortAsc((a) => !a);
    } else {
      setSortKey(key);
      setSortAsc(true);
    }
    setPage(1);
  };

  const processed = useMemo(() => {
    let data = studentsProgress.filter((s) =>
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.roll.toLowerCase().includes(search.toLowerCase())
    );
    data = [...data].sort((a, b) => {
      let valA = a[sortKey];
      let valB = b[sortKey];
      if (typeof valA === 'string') valA = valA.toLowerCase();
      if (typeof valB === 'string') valB = valB.toLowerCase();
      if (valA < valB) return sortAsc ? -1 : 1;
      if (valA > valB) return sortAsc ? 1 : -1;
      return 0;
    });
    return data;
  }, [studentsProgress, search, sortKey, sortAsc]);

  const totalPages = Math.max(1, Math.ceil(processed.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pageData = processed.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);
  const arrow = (key) => (sortKey === key ? (sortAsc ? ' ↑' : ' ↓') : '');

  // Compute selected student's subject breakdown directly from marksByStudent
  const selectedSubjectMarks = useMemo(() => {
    if (!selectedStudent) return [];
    return marksByStudent[selectedStudent.id] || studentMarks;
  }, [selectedStudent, marksByStudent, studentMarks]);

  const strongSubjects = selectedSubjectMarks.filter((m) => m.obtained >= 80);
  const weakSubjects = selectedSubjectMarks.filter((m) => m.obtained < 80);

  const handleUpdateMark = async (e) => {
    e.preventDefault();
    if (!selectedStudent) return;
    const num = Number(editScore);
    if (Number.isNaN(num) || num < 0 || num > 100) {
      setToast({ message: 'Please enter marks between 0 and 100.', type: 'error' });
      return;
    }
    await updateStudentMark({ studentId: selectedStudent.id, subject: editSubject, obtained: num });
    setToast({ message: `Updated ${selectedStudent.name}'s ${editSubject} marks to ${num}/100!`, type: 'success' });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      <section className="card" style={{ backgroundColor: 'var(--accent-cream)', borderLeft: '5px solid var(--primary-medium)' }}>
        <h2 style={{ color: 'var(--primary-dark)', marginBottom: '6px' }}>
          📊 Mentee Progress Roster &amp; Student Performance Analytics
        </h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
          Monitor undergraduate mentees, compare subject marks, quiz performance, attendance, and improvement trends.
        </p>
      </section>

      {/* Search bar */}
      <div className="card">
        <div className="form-group" style={{ marginBottom: 0 }}>
          <label className="form-label" htmlFor="student-search">🔍 Search Mentee by Name or Roll No.</label>
          <input
            id="student-search"
            type="text"
            className="form-input"
            placeholder="Type a mentee's name or roll number (e.g. Aarav, 22CS101)…"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          />
        </div>
      </div>

      {/* Table */}
      <div className="table-container">
        <table className="custom-table">
          <thead>
            <tr>
              <th>Roll No.</th>
              <th style={{ cursor: 'pointer' }} onClick={() => handleSort('name')}>Mentee Name{arrow('name')}</th>
              <th>Coursework</th>
              <th style={{ cursor: 'pointer' }} onClick={() => handleSort('score')}>Score{arrow('score')}</th>
              <th>Attendance</th>
              <th>Status</th>
              <th>Analytics</th>
            </tr>
          </thead>
          <tbody>
            {pageData.length === 0 ? (
              <tr>
                <td colSpan={7} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '24px' }}>
                  No mentees match your search.
                </td>
              </tr>
            ) : (
              pageData.map((student) => (
                <tr key={student.id}>
                  <td><strong>{student.roll}</strong></td>
                  <td>{student.name}</td>
                  <td>{student.completion}%</td>
                  <td><strong>{student.score}%</strong></td>
                  <td>
                    <span style={{ fontWeight: 'bold', color: student.attendance < 75 ? '#dc2626' : '#16a34a' }}>
                      {student.attendance}%
                    </span>
                  </td>
                  <td><Badge status={student.status} /></td>
                  <td>
                    <button
                      type="button"
                      className={selectedStudent?.id === student.id ? 'btn-primary' : 'btn-secondary'}
                      style={{ width: 'auto', padding: '5px 12px', fontSize: '0.8rem' }}
                      onClick={() => setSelectedStudent(student)}
                    >
                      📈 Inspect
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', justifyContent: 'center' }}>
          <button type="button" className="btn-secondary" onClick={() => setPage((p) => p - 1)} disabled={currentPage === 1}>
            ← Prev
          </button>
          <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', fontWeight: '600' }}>
            Page {currentPage} of {totalPages}
          </span>
          <button type="button" className="btn-secondary" onClick={() => setPage((p) => p + 1)} disabled={currentPage === totalPages}>
            Next →
          </button>
        </div>
      )}

      {/* Selected Student Performance Analytics */}
      {selectedStudent && (
        <section className="card" style={{ border: '2px solid var(--primary-medium)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginBottom: '16px' }}>
            <div>
              <h3 style={{ margin: 0, color: 'var(--primary-dark)' }}>
                📈 Performance Analytics: {selectedStudent.name} ({selectedStudent.roll})
              </h3>
              <p style={{ margin: '4px 0 0 0', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                Overall Score: <strong>{selectedStudent.score}%</strong> · Attendance: <strong>{selectedStudent.attendance}%</strong> · Quiz Attempts: <strong>{quizSubmissions.length}</strong>
              </p>
            </div>
            <Badge status={selectedStudent.status} />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px', marginBottom: '20px' }}>
            <SimpleBarChart
              title="📚 Subject-Wise Marks"
              items={selectedSubjectMarks.map((m) => ({ label: m.subject, value: m.obtained, maxValue: m.total }))}
            />
            <SimpleTrendChart
              title="🚀 Semester Improvement Trend"
              points={semesterHistory.map((s) => ({
                label: s.semester,
                value: selectedStudent.id === 'STU2026' ? s.percentage : Math.max(45, Math.min(98, s.percentage + (selectedStudent.score - 90))),
              }))}
            />
          </div>

          {/* Strong & Weak Subjects */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '16px', marginBottom: '20px' }}>
            <div style={{ padding: '14px', borderRadius: '8px', backgroundColor: '#f0fdf4', border: '1px solid #86efac' }}>
              <strong style={{ color: '#15803d' }}>🌟 Strong Subjects (80%+)</strong>
              <ul style={{ margin: '8px 0 0 18px', fontSize: '0.88rem', color: '#166534' }}>
                {strongSubjects.length === 0 ? <li>None yet</li> : strongSubjects.map((s) => (
                  <li key={s.id}>{s.subject}: {s.obtained}%</li>
                ))}
              </ul>
            </div>
            <div style={{ padding: '14px', borderRadius: '8px', backgroundColor: '#fffbeb', border: '1px solid #fde68a' }}>
              <strong style={{ color: '#b45309' }}>⚠️ Needs Attention (&lt; 80%)</strong>
              <ul style={{ margin: '8px 0 0 18px', fontSize: '0.88rem', color: '#92400e' }}>
                {weakSubjects.length === 0 ? <li>No weak subjects identified</li> : weakSubjects.map((s) => (
                  <li key={s.id}>{s.subject}: {s.obtained}%</li>
                ))}
              </ul>
            </div>
          </div>

          {/* Update Marks for Selected Student (Syncs to Student & Linked Parent) */}
          <form onSubmit={handleUpdateMark} style={{ paddingTop: '14px', borderTop: '1px solid var(--border-color)', display: 'flex', gap: '12px', flexWrap: 'wrap', alignItems: 'end' }}>
            <div>
              <label className="form-label" htmlFor="upd-sub">Update Marks for {selectedStudent.name}</label>
              <select id="upd-sub" className="form-select" value={editSubject} onChange={(e) => setEditSubject(e.target.value)}>
                {selectedSubjectMarks.map((m) => (
                  <option key={m.id} value={m.subject}>{m.subject}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="form-label" htmlFor="upd-score">Marks (/100)</label>
              <input id="upd-score" type="number" min="0" max="100" className="form-input" value={editScore} onChange={(e) => setEditScore(e.target.value)} style={{ width: '120px' }} />
            </div>
            <button type="submit" className="btn-primary" style={{ width: 'auto' }}>
              💾 Update Marks
            </button>
          </form>
        </section>
      )}
    </div>
  );
}

export default StudentProgress;
