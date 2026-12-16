import React, { useState } from 'react';
import { useData } from '../../context/DataContext';
import Toast from '../common/Toast';

/**
 * MentorTimetable Component
 * Create, edit, and delete class schedules.
 * Changes are immediately reflected in Student & Parent Timetable views.
 */
function MentorTimetable({ user = {} }) {
  const { timetable, saveTimetableEntry, deleteTimetableEntry } = useData();

  const [editingId, setEditingId] = useState(null);
  const [subject, setSubject] = useState('DBMS & SQL');
  const [subjectCode, setSubjectCode] = useState('CS-301');
  const [dayOfWeek, setDayOfWeek] = useState('Monday');
  const [classDate, setClassDate] = useState('2026-12-21');
  const [startTime, setStartTime] = useState('10:00');
  const [endTime, setEndTime] = useState('11:00');
  const [room, setRoom] = useState('LH-203');
  const [details, setDetails] = useState('');
  const [error, setError] = useState('');
  const [toast, setToast] = useState(null);

  const resetForm = () => {
    setEditingId(null);
    setSubject('DBMS & SQL');
    setSubjectCode('CS-301');
    setDayOfWeek('Monday');
    setClassDate('2026-12-21');
    setStartTime('10:00');
    setEndTime('11:00');
    setRoom('LH-203');
    setDetails('');
    setError('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!subject.trim() || !room.trim() || !startTime || !endTime) {
      setError('Subject, room, start time, and end time are required.');
      return;
    }
    setError('');

    saveTimetableEntry({
      id: editingId || undefined,
      subject: subject.trim(),
      subjectCode: subjectCode.trim(),
      dayOfWeek,
      classDate,
      startTime,
      endTime,
      room: room.trim(),
      targetSection: 'CSE-A',
      mentorName: user?.name || 'Dr. Ramesh Verma',
      details: details.trim() || 'Regular Lecture Session',
    });

    setToast({
      message: editingId ? 'Class schedule updated!' : 'New class added to timetable!',
      type: 'success',
    });
    resetForm();
  };

  const handleEdit = (entry) => {
    setEditingId(entry.id);
    setSubject(entry.subject);
    setSubjectCode(entry.subjectCode || '');
    setDayOfWeek(entry.dayOfWeek);
    setClassDate(entry.classDate || '');
    setStartTime(entry.startTime);
    setEndTime(entry.endTime);
    setRoom(entry.room);
    setDetails(entry.details || '');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = (id) => {
    deleteTimetableEntry(id);
    if (editingId === id) resetForm();
    setToast({ message: 'Class schedule removed.', type: 'info' });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      <div className="card" style={{ backgroundColor: 'var(--accent-cream)', borderLeft: '5px solid var(--primary-medium)' }}>
        <h2 style={{ color: 'var(--primary-dark)', margin: 0, fontSize: '1.6rem' }}>
          🕒 Class &amp; Timetable Management
        </h2>
        <p style={{ color: 'var(--text-secondary)', marginTop: '4px', fontSize: '0.95rem' }}>
          Schedule lectures and lab sessions. Updates appear automatically in Student and Parent timetables.
        </p>
      </div>

      {/* Add / Edit Class Form */}
      <section className="card">
        <h3 style={{ margin: '0 0 14px 0', color: 'var(--primary-dark)' }}>
          {editingId ? '✏️ Edit Class Schedule' : '➕ Add Class Schedule'}
        </h3>
        {error && <div className="error-message">{error}</div>}
        <form onSubmit={handleSubmit} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '12px', alignItems: 'end' }}>
          <div>
            <label className="form-label" htmlFor="tt-sub">Subject</label>
            <input id="tt-sub" type="text" className="form-input" value={subject} onChange={(e) => setSubject(e.target.value)} />
          </div>
          <div>
            <label className="form-label" htmlFor="tt-code">Course Code</label>
            <input id="tt-code" type="text" className="form-input" value={subjectCode} onChange={(e) => setSubjectCode(e.target.value)} />
          </div>
          <div>
            <label className="form-label" htmlFor="tt-day">Day</label>
            <select id="tt-day" className="form-select" value={dayOfWeek} onChange={(e) => setDayOfWeek(e.target.value)}>
              {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'].map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="form-label" htmlFor="tt-date">Date</label>
            <input id="tt-date" type="date" className="form-input" value={classDate} onChange={(e) => setClassDate(e.target.value)} />
          </div>
          <div>
            <label className="form-label" htmlFor="tt-start">Start Time</label>
            <input id="tt-start" type="time" className="form-input" value={startTime} onChange={(e) => setStartTime(e.target.value)} />
          </div>
          <div>
            <label className="form-label" htmlFor="tt-end">End Time</label>
            <input id="tt-end" type="time" className="form-input" value={endTime} onChange={(e) => setEndTime(e.target.value)} />
          </div>
          <div>
            <label className="form-label" htmlFor="tt-room">Room / Lab</label>
            <input id="tt-room" type="text" className="form-input" value={room} onChange={(e) => setRoom(e.target.value)} />
          </div>
          <div>
            <label className="form-label" htmlFor="tt-details">Topic / Details</label>
            <input id="tt-details" type="text" className="form-input" placeholder="e.g. Indexing & Joins" value={details} onChange={(e) => setDetails(e.target.value)} />
          </div>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button type="submit" className="btn-primary" style={{ width: 'auto' }}>
              {editingId ? '💾 Update' : '+ Add Class'}
            </button>
            {editingId && (
              <button type="button" className="btn-secondary" onClick={resetForm}>Cancel</button>
            )}
          </div>
        </form>
      </section>

      {/* Upcoming Classes Table */}
      <section className="card">
        <h3 style={{ margin: '0 0 14px 0', color: 'var(--primary-dark)' }}>
          📅 Upcoming Class Timetable ({timetable.length})
        </h3>
        <div className="table-container">
          <table className="custom-table">
            <thead>
              <tr>
                <th>Day &amp; Date</th>
                <th>Time</th>
                <th>Subject</th>
                <th>Room</th>
                <th>Topic / Details</th>
                <th>Actions</th>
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
                  <td>{cls.room}</td>
                  <td>{cls.details}</td>
                  <td>
                    <div style={{ display: 'flex', gap: '6px' }}>
                      <button type="button" className="btn-secondary" style={{ padding: '4px 10px', fontSize: '0.8rem' }} onClick={() => handleEdit(cls)}>
                        ✏️ Edit
                      </button>
                      <button type="button" className="btn-secondary" style={{ padding: '4px 10px', fontSize: '0.8rem', color: '#dc2626' }} onClick={() => handleDelete(cls.id)}>
                        🗑️ Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

export default MentorTimetable;
