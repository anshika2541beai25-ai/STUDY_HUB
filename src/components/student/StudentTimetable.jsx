import React, { useState } from 'react';
import { useData } from '../../context/DataContext';

/**
 * StudentTimetable Component
 * Displays class schedule managed by Mentors and upcoming Semester Exam dates.
 */
function StudentTimetable() {
  const { timetable, examSchedules } = useData();
  const [dayFilter, setDayFilter] = useState('All');

  const days = ['All', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

  const filteredClasses = timetable.filter(
    (c) => dayFilter === 'All' || c.dayOfWeek === dayFilter
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div className="card" style={{ backgroundColor: 'var(--accent-cream)', borderLeft: '5px solid var(--primary-medium)' }}>
        <h2 style={{ color: 'var(--primary-dark)', margin: 0, fontSize: '1.6rem' }}>
          🕒 Class Timetable &amp; Exam Schedule
        </h2>
        <p style={{ color: 'var(--text-secondary)', marginTop: '4px', fontSize: '0.95rem' }}>
          Live weekly class schedule published by your mentors along with upcoming semester exam dates.
        </p>
      </div>

      {/* Day Filter */}
      <div className="card" style={{ padding: '14px 18px' }}>
        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
          {days.map((d) => (
            <button
              key={d}
              type="button"
              className={dayFilter === d ? 'btn-primary' : 'btn-secondary'}
              style={{ width: 'auto', padding: '6px 12px', fontSize: '0.82rem' }}
              onClick={() => setDayFilter(d)}
            >
              {d}
            </button>
          ))}
        </div>
      </div>

      {/* Weekly Classes Table */}
      <div className="card">
        <h3 style={{ margin: '0 0 14px 0', color: 'var(--primary-dark)' }}>
          📚 Scheduled Classes ({filteredClasses.length})
        </h3>
        {filteredClasses.length === 0 ? (
          <p style={{ color: 'var(--text-muted)' }}>No classes scheduled for {dayFilter}.</p>
        ) : (
          <div className="table-container">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Day &amp; Date</th>
                  <th>Time</th>
                  <th>Subject</th>
                  <th>Mentor / Faculty</th>
                  <th>Room</th>
                  <th>Topic / Details</th>
                </tr>
              </thead>
              <tbody>
                {filteredClasses.map((cls) => (
                  <tr key={cls.id}>
                    <td>
                      <strong>{cls.dayOfWeek}</strong>
                      {cls.classDate && (
                        <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{cls.classDate}</div>
                      )}
                    </td>
                    <td>{cls.startTime} - {cls.endTime}</td>
                    <td>
                      <strong>{cls.subject}</strong>
                      {cls.subjectCode && (
                        <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{cls.subjectCode}</div>
                      )}
                    </td>
                    <td>{cls.mentorName || 'Faculty Mentor'}</td>
                    <td>{cls.room}</td>
                    <td style={{ color: 'var(--text-secondary)' }}>{cls.details}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Upcoming Exam Schedule */}
      <div className="card">
        <h3 style={{ margin: '0 0 14px 0', color: 'var(--primary-dark)' }}>
          📝 Upcoming Semester Examination Schedule
        </h3>
        <div className="table-container">
          <table className="custom-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Time</th>
                <th>Subject</th>
                <th>Examination</th>
                <th>Hall / Venue</th>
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
      </div>
    </div>
  );
}

export default StudentTimetable;
