import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { NoLinkedChildNotice } from './LinkedChildCard';

/**
 * ParentTimetable Component
 * Read-only view of the linked child's weekly class timetable and upcoming exam schedule.
 */
function ParentTimetable() {
  const { linkedStudent } = useAuth();
  const { timetable, examSchedules } = useData();

  if (!linkedStudent) {
    return <NoLinkedChildNotice />;
  }

  const student = {
    fullName: linkedStudent.fullName,
    section: linkedStudent.section || 'CSE-A',
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div className="card" style={{ backgroundColor: 'var(--accent-cream)', borderLeft: '5px solid var(--primary-medium)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
          <div>
            <h2 style={{ color: 'var(--primary-dark)', margin: 0, fontSize: '1.6rem' }}>
              🕒 Weekly Timetable &amp; Examination Schedule
            </h2>
            <p style={{ color: 'var(--text-secondary)', marginTop: '4px', fontSize: '0.95rem' }}>
              Class timings and upcoming semester exams for <strong>{student.fullName}</strong> ({student.section}).
            </p>
          </div>
          <span className="badge badge-ontrack">🔒 Read-Only Parent Access</span>
        </div>
      </div>

      {/* Weekly Class Timetable */}
      <section className="card">
        <h3 style={{ margin: '0 0 14px 0', color: 'var(--primary-dark)' }}>
          📚 Weekly Class Timetable ({timetable.length} Classes)
        </h3>
        <div className="table-container">
          <table className="custom-table">
            <thead>
              <tr>
                <th>Day &amp; Date</th>
                <th>Time</th>
                <th>Subject</th>
                <th>Faculty</th>
                <th>Room</th>
                <th>Topic</th>
              </tr>
            </thead>
            <tbody>
              {timetable.map((cls) => (
                <tr key={cls.id}>
                  <td>
                    <strong>{cls.dayOfWeek}</strong>
                    {cls.classDate && <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{cls.classDate}</div>}
                  </td>
                  <td>{cls.startTime} - {cls.endTime}</td>
                  <td><strong>{cls.subject}</strong> ({cls.subjectCode})</td>
                  <td>{cls.mentorName || 'Faculty Mentor'}</td>
                  <td>{cls.room}</td>
                  <td style={{ color: 'var(--text-secondary)' }}>{cls.details}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Upcoming Examination Dates */}
      <section className="card">
        <h3 style={{ margin: '0 0 14px 0', color: 'var(--primary-dark)' }}>
          📝 Upcoming Semester Examination Schedule
        </h3>
        <div className="table-container">
          <table className="custom-table">
            <thead>
              <tr>
                <th>Exam Date</th>
                <th>Time</th>
                <th>Subject</th>
                <th>Examination</th>
                <th>Venue</th>
              </tr>
            </thead>
            <tbody>
              {examSchedules.map((exam) => (
                <tr key={exam.id}>
                  <td><strong>{exam.examDate}</strong></td>
                  <td>{exam.startTime} - {exam.endTime}</td>
                  <td><strong>{exam.subject}</strong> ({exam.subjectCode})</td>
                  <td>{exam.examName}</td>
                  <td>{exam.room}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

export default ParentTimetable;
