import React, { useState } from 'react';
import { useData } from '../../context/DataContext';
import Toast from '../common/Toast';

/**
 * MentorAssignments Component
 * Allows mentors to create assignments, attach resource links,
 * select target mentees/groups, view student submissions, and award marks & feedback.
 */
function MentorAssignments({ user = {} }) {
  const {
    assignments,
    assignmentSubmissions,
    studentsProgress,
    createAssignment,
    gradeAssignmentSubmission,
  } = useData();

  const [isCreating, setIsCreating] = useState(false);
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState('DBMS & SQL');
  const [description, setDescription] = useState('');
  const [targetGroup, setTargetGroup] = useState('All Students');
  const [dueDate, setDueDate] = useState('2026-12-30');
  const [maxMarks, setMaxMarks] = useState(100);
  const [resourceUrl, setResourceUrl] = useState('');
  const [error, setError] = useState('');
  const [toast, setToast] = useState(null);

  // Grading state per submission
  const [gradingId, setGradingId] = useState(null);
  const [gradeMarks, setGradeMarks] = useState('');
  const [gradeFeedback, setGradeFeedback] = useState('');

  const handleCreate = async (e) => {
    e.preventDefault();
    if (title.trim().length < 3) {
      setError('Assignment title must be at least 3 characters.');
      return;
    }
    if (description.trim().length < 10) {
      setError('Description must be at least 10 characters.');
      return;
    }
    if (!dueDate) {
      setError('Please choose a submission deadline.');
      return;
    }
    setError('');

    const res = await createAssignment({
      title: title.trim(),
      subject,
      description: description.trim(),
      targetGroup,
      dueDate,
      maxMarks,
      resourceUrl: resourceUrl.trim(),
      mentorName: user?.name || 'Dr. Ramesh Verma',
    });

    if (res.ok) {
      setToast({ message: `Assignment "${title.trim()}" created and students notified!`, type: 'success' });
      setIsCreating(false);
      setTitle('');
      setDescription('');
      setResourceUrl('');
    }
  };

  const handleStartGrade = (sub, assignmentMax) => {
    setGradingId(sub.id);
    setGradeMarks(sub.marksObtained !== null ? String(sub.marksObtained) : String(Math.round(assignmentMax * 0.85)));
    setGradeFeedback(sub.mentorFeedback || '');
  };

  const handleSaveGrade = async (e, sub, assignmentMax) => {
    e.preventDefault();
    const num = Number(gradeMarks);
    if (Number.isNaN(num) || num < 0 || num > assignmentMax) {
      setToast({ message: `Marks must be between 0 and ${assignmentMax}.`, type: 'error' });
      return;
    }
    await gradeAssignmentSubmission({
      submissionId: sub.id,
      marksObtained: num,
      maxMarks: assignmentMax,
      mentorFeedbackText: gradeFeedback.trim() || 'Reviewed and graded.',
    });
    setGradingId(null);
    setToast({ message: `Saved grade (${num}/${assignmentMax}) for ${sub.studentName}!`, type: 'success' });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      {/* Header */}
      <div className="card" style={{ backgroundColor: 'var(--accent-cream)', borderLeft: '5px solid var(--primary-medium)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
          <div>
            <h2 style={{ color: 'var(--primary-dark)', margin: 0, fontSize: '1.6rem' }}>
              📑 Mentor Assignment Management
            </h2>
            <p style={{ color: 'var(--text-secondary)', marginTop: '4px', fontSize: '0.95rem' }}>
              Create coursework assignments, review student file submissions, and provide marks and feedback.
            </p>
          </div>
          <button
            type="button"
            className="btn-primary"
            style={{ width: 'auto' }}
            onClick={() => setIsCreating(!isCreating)}
          >
            {isCreating ? '✖ Close Form' : '➕ Create Assignment'}
          </button>
        </div>
      </div>

      {/* Create Assignment Form */}
      {isCreating && (
        <section className="card" style={{ border: '2px solid var(--primary-medium)' }}>
          <h3 style={{ margin: '0 0 16px 0', color: 'var(--primary-dark)' }}>➕ Create New Assignment</h3>
          {error && <div className="error-message">{error}</div>}
          <form onSubmit={handleCreate} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '14px' }}>
              <div>
                <label className="form-label" htmlFor="assign-title">Assignment Title</label>
                <input
                  id="assign-title"
                  type="text"
                  className="form-input"
                  placeholder="e.g. SQL Query Indexing Lab"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
              </div>
              <div>
                <label className="form-label" htmlFor="assign-subject">Subject</label>
                <select id="assign-subject" className="form-select" value={subject} onChange={(e) => setSubject(e.target.value)}>
                  <option value="DBMS & SQL">DBMS &amp; SQL</option>
                  <option value="Applied Statistics">Applied Statistics</option>
                  <option value="OOPS in Java">OOPS in Java</option>
                  <option value="FEE (Electrical Eng.)">FEE (Electrical Eng.)</option>
                  <option value="Database Systems Lab">Database Systems Lab</option>
                </select>
              </div>
              <div>
                <label className="form-label" htmlFor="assign-target">Target Student / Group</label>
                <select id="assign-target" className="form-select" value={targetGroup} onChange={(e) => setTargetGroup(e.target.value)}>
                  <option value="All Students">All Students (Batch CSE-A)</option>
                  {studentsProgress.map((s) => (
                    <option key={s.id} value={s.name}>{s.name} ({s.roll})</option>
                  ))}
                </select>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '14px' }}>
              <div>
                <label className="form-label" htmlFor="assign-due">Submission Deadline</label>
                <input id="assign-due" type="date" className="form-input" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
              </div>
              <div>
                <label className="form-label" htmlFor="assign-max">Maximum Marks</label>
                <input id="assign-max" type="number" min="10" max="200" className="form-input" value={maxMarks} onChange={(e) => setMaxMarks(e.target.value)} />
              </div>
              <div>
                <label className="form-label" htmlFor="assign-res">Attach Resource URL (Optional)</label>
                <input id="assign-res" type="url" className="form-input" placeholder="https://..." value={resourceUrl} onChange={(e) => setResourceUrl(e.target.value)} />
              </div>
            </div>

            <div>
              <label className="form-label" htmlFor="assign-desc">Assignment Description &amp; Instructions</label>
              <textarea
                id="assign-desc"
                className="form-textarea"
                rows="3"
                placeholder="Describe deliverables, formatting guidelines (PDF/DOCX), and grading criteria..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>

            <div>
              <button type="submit" className="btn-primary" style={{ width: 'auto' }}>
                🚀 Publish Assignment
              </button>
            </div>
          </form>
        </section>
      )}

      {/* Assignments & Student Submissions */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
        {assignments.map((item) => {
          const subs = assignmentSubmissions.filter((s) => s.assignmentId === item.id);
          return (
            <article key={item.id} className="card" style={{ borderLeft: '5px solid var(--primary-medium)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '10px' }}>
                <div>
                  <span style={{ fontSize: '0.78rem', fontWeight: '700', padding: '3px 8px', borderRadius: '6px', backgroundColor: 'var(--primary-subtle)', color: 'var(--primary-medium)' }}>
                    {item.subject} · {item.targetGroup}
                  </span>
                  <h3 style={{ margin: '8px 0 4px 0', color: 'var(--primary-dark)' }}>{item.title}</h3>
                  <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-secondary)' }}>{item.description}</p>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontWeight: '700' }}>Max: {item.maxMarks} Marks</div>
                  <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>Due: {item.dueDate}</div>
                </div>
              </div>

              {/* Submissions Section */}
              <div style={{ marginTop: '16px', paddingTop: '14px', borderTop: '1px solid var(--border-color)' }}>
                <h4 style={{ margin: '0 0 10px 0', fontSize: '0.98rem', color: 'var(--primary-dark)' }}>
                  📥 Student Submissions ({subs.length})
                </h4>

                {subs.length === 0 ? (
                  <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--text-muted)' }}>
                    No student submissions uploaded yet.
                  </p>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    {subs.map((sub) => (
                      <div key={sub.id} style={{ padding: '12px 14px', backgroundColor: '#f8fafc', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
                          <div>
                            <strong>{sub.studentName}</strong> ({sub.studentRoll}) — 📄 <strong>{sub.fileName}</strong>
                            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                              Submitted: {sub.submittedAt} {sub.studentNotes ? `· Note: "${sub.studentNotes}"` : ''}
                            </div>
                          </div>

                          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <span className={`badge ${sub.status === 'Graded' ? 'badge-excellent' : 'badge-ontrack'}`}>
                              {sub.status === 'Graded' ? `Graded: ${sub.marksObtained}/${item.maxMarks}` : 'Pending Review'}
                            </span>
                            <button
                              type="button"
                              className="btn-secondary"
                              style={{ padding: '5px 12px', fontSize: '0.82rem' }}
                              onClick={() => handleStartGrade(sub, item.maxMarks)}
                            >
                              {sub.status === 'Graded' ? '✏️ Update Grade' : '✅ Review & Grade'}
                            </button>
                          </div>
                        </div>

                        {sub.mentorFeedback && gradingId !== sub.id && (
                          <div style={{ marginTop: '8px', fontSize: '0.85rem', color: '#15803d' }}>
                            💬 Feedback: "{sub.mentorFeedback}"
                          </div>
                        )}

                        {gradingId === sub.id && (
                          <form
                            onSubmit={(e) => handleSaveGrade(e, sub, item.maxMarks)}
                            style={{ marginTop: '12px', display: 'grid', gridTemplateColumns: '140px 1fr auto', gap: '10px', alignItems: 'end' }}
                          >
                            <div>
                              <label className="form-label">Marks (/{item.maxMarks})</label>
                              <input
                                type="number"
                                min="0"
                                max={item.maxMarks}
                                className="form-input"
                                value={gradeMarks}
                                onChange={(e) => setGradeMarks(e.target.value)}
                              />
                            </div>
                            <div>
                              <label className="form-label">Mentor Feedback</label>
                              <input
                                type="text"
                                className="form-input"
                                placeholder="Write constructive feedback..."
                                value={gradeFeedback}
                                onChange={(e) => setGradeFeedback(e.target.value)}
                              />
                            </div>
                            <div style={{ display: 'flex', gap: '6px' }}>
                              <button type="submit" className="btn-primary" style={{ width: 'auto' }}>Save</button>
                              <button type="button" className="btn-secondary" onClick={() => setGradingId(null)}>Cancel</button>
                            </div>
                          </form>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}

export default MentorAssignments;
