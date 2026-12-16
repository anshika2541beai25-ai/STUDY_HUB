import React, { useState } from 'react';
import { useData } from '../../context/DataContext';
import Toast from '../common/Toast';

/**
 * TeacherStudentNotes — Mentor Feedback & Remarks Manager
 * Lets mentors provide academic feedback and improvement suggestions,
 * saves feedback history, and syncs directly to Student & Parent views.
 */
function TeacherStudentNotes({ user = {} }) {
  const { studentsProgress, mentorFeedback, addMentorFeedback, deleteMentorFeedback } = useData();

  const [selectedStudent, setSelectedStudent] = useState('All Students');
  const [subject, setSubject] = useState('DBMS & SQL');
  const [feedbackText, setFeedbackText] = useState('');
  const [suggestions, setSuggestions] = useState('');
  const [errors, setErrors] = useState({});
  const [toast, setToast] = useState(null);

  const validate = () => {
    const newErrors = {};
    if (subject.trim().length < 2) newErrors.subject = 'Course/Subject name must be at least 2 characters.';
    if (feedbackText.trim().length < 10) newErrors.feedback = 'Academic feedback must be at least 10 characters.';
    return newErrors;
  };

  const handleAddFeedback = async (e) => {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    setErrors({});

    await addMentorFeedback({
      studentName: selectedStudent,
      subject,
      text: feedbackText,
      suggestions,
      mentorName: user.name || 'Dr. Ramesh Verma',
    });

    setFeedbackText('');
    setSuggestions('');
    setToast({
      message:
        selectedStudent === 'All Students'
          ? 'Feedback published to all students!'
          : `Feedback published for ${selectedStudent}!`,
      type: 'success',
    });
  };

  return (
    <div>
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      <section className="card" style={{ marginBottom: '28px', borderLeft: '5px solid var(--primary-medium)' }}>
        <h2>📝 Mentor Feedback, Remarks &amp; Mentee Notes</h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: '4px' }}>
          Provide academic feedback and actionable improvement suggestions. Students can view all published remarks immediately.
        </p>

        <form onSubmit={handleAddFeedback} style={{ marginTop: '16px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '14px' }}>
            <div className="form-group">
              <label className="form-label" htmlFor="select-student">Recipient Audience</label>
              <select
                id="select-student"
                className="form-select"
                value={selectedStudent}
                onChange={(e) => setSelectedStudent(e.target.value)}
              >
                <option value="All Students">📢 All Students (Broadcast)</option>
                {studentsProgress.map((std) => (
                  <option key={std.id} value={std.name}>
                    👤 {std.name} (Roll: {std.roll})
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="select-subject">Semester Course / Subject</label>
              <input
                id="select-subject"
                type="text"
                className="form-input"
                value={subject}
                onChange={(e) => {
                  setSubject(e.target.value);
                  setErrors((err) => ({ ...err, subject: '' }));
                }}
                placeholder="e.g., DBMS & SQL, Applied Statistics"
              />
              {errors.subject && <div className="error-message" style={{ marginTop: '6px', marginBottom: 0 }}>{errors.subject}</div>}
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="feedback-text">
              Academic Feedback &amp; Remarks
            </label>
            <textarea
              id="feedback-text"
              className="form-textarea"
              rows="3"
              placeholder="Write detailed academic feedback on student performance..."
              value={feedbackText}
              onChange={(e) => {
                setFeedbackText(e.target.value);
                setErrors((err) => ({ ...err, feedback: '' }));
              }}
            />
            {errors.feedback && <div className="error-message" style={{ marginTop: '6px', marginBottom: 0 }}>{errors.feedback}</div>}
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="feedback-suggestions">
              Improvement Suggestions (Optional)
            </label>
            <input
              id="feedback-suggestions"
              type="text"
              className="form-input"
              placeholder="e.g. Practice 10 normalization problems before Sessional Test 2"
              value={suggestions}
              onChange={(e) => setSuggestions(e.target.value)}
            />
          </div>

          <button type="submit" className="btn-primary" style={{ width: 'auto' }}>
            💬 Save &amp; Publish Feedback
          </button>
        </form>
      </section>

      {/* Feedback History */}
      <section>
        <h3 style={{ marginBottom: '14px', color: 'var(--primary-dark)' }}>
          📋 Saved Feedback History ({mentorFeedback.length})
        </h3>
        {mentorFeedback.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', color: 'var(--text-secondary)' }}>
            No feedback notes published yet.
          </div>
        ) : (
          <div className="notes-grid">
            {mentorFeedback.map((item) => (
              <article key={item.id} className="note-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <span style={{ fontSize: '0.82rem', fontWeight: 'bold', backgroundColor: 'var(--primary-subtle)', color: 'var(--primary-medium)', padding: '3px 8px', borderRadius: '8px' }}>
                    {item.studentName === 'All Students' ? '📢 All Students' : `👤 ${item.studentName}`}
                  </span>
                  <button
                    type="button"
                    onClick={() => deleteMentorFeedback(item.id)}
                    style={{ background: 'none', border: 'none', color: '#dc2626', cursor: 'pointer', fontSize: '0.85rem' }}
                    title="Delete Feedback"
                  >
                    🗑️
                  </button>
                </div>
                <div style={{ fontSize: '0.9rem', fontWeight: 'bold', color: 'var(--primary-dark)', marginTop: '8px' }}>
                  📚 Course: {item.subject}
                </div>
                <div className="note-card-date">
                  📅 {item.date} {item.mentorName ? `· Mentor: ${item.mentorName}` : ''}
                </div>
                <p style={{ fontSize: '0.9rem', color: 'var(--text-primary)', marginTop: '8px', lineHeight: '1.5' }}>
                  "{item.text}"
                </p>
                {item.suggestions && (
                  <p style={{ fontSize: '0.84rem', color: '#0369a1', marginTop: '6px' }}>
                    💡 Suggestion: {item.suggestions}
                  </p>
                )}
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default TeacherStudentNotes;
