import React, { useState } from 'react';
import { useData } from '../../context/DataContext';
import Toast from '../common/Toast';

const ALLOWED_EXTENSIONS = ['.pdf', '.doc', '.docx'];

/**
 * StudentAssignments Component
 * Lists mentor-created assignments, allows filtering (All / Pending / Completed),
 * supports PDF/DOCX file uploads with validation, and displays mentor marks & feedback.
 */
function StudentAssignments({ user = {} }) {
  const { assignments, assignmentSubmissions, submitAssignment, loading } = useData();
  const [filterStatus, setFilterStatus] = useState('All');
  const [selectedAssignmentId, setSelectedAssignmentId] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [notes, setNotes] = useState('');
  const [formError, setFormError] = useState('');
  const [toast, setToast] = useState(null);

  const studentId = user?.id || 'STU2026';

  const getSubmission = (assignmentId) =>
    assignmentSubmissions.find(
      (s) => s.assignmentId === assignmentId && (s.studentId === studentId || s.studentName === user?.name)
    );

  // Filter assignments targeted to All Students or this student
  const visibleAssignments = assignments.filter((a) => {
    const isTarget =
      !a.targetGroup ||
      a.targetGroup === 'All Students' ||
      a.targetGroup.toLowerCase() === (user?.name || 'Aarav Sharma').toLowerCase();

    if (!isTarget) return false;

    const submission = getSubmission(a.id);
    if (filterStatus === 'Pending') return !submission;
    if (filterStatus === 'Completed') return Boolean(submission);
    return true;
  });

  const handleFileChange = (e) => {
    setFormError('');
    const file = e.target.files?.[0];
    if (!file) {
      setSelectedFile(null);
      return;
    }

    const lower = file.name.toLowerCase();
    const validType = ALLOWED_EXTENSIONS.some((ext) => lower.endsWith(ext));
    if (!validType) {
      setFormError('Invalid file format. Please upload a PDF (.pdf) or Word (.doc, .docx) file.');
      setSelectedFile(null);
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setFormError('File size must be under 10 MB.');
      setSelectedFile(null);
      return;
    }

    setSelectedFile(file);
  };

  const handleSubmitFile = async (e, assignmentId) => {
    e.preventDefault();
    if (!selectedFile) {
      setFormError('Please select a PDF or DOCX file to upload.');
      return;
    }

    const res = await submitAssignment({
      assignmentId,
      student: user,
      file: selectedFile,
      studentNotes: notes.trim(),
    });

    if (res.ok) {
      setToast({ message: `Assignment uploaded successfully: ${selectedFile.name}`, type: 'success' });
      setSelectedAssignmentId(null);
      setSelectedFile(null);
      setNotes('');
      setFormError('');
    } else {
      setFormError(res.message || 'Upload failed.');
    }
  };

  const pendingCount = assignments.filter((a) => !getSubmission(a.id)).length;
  const completedCount = assignments.filter((a) => Boolean(getSubmission(a.id))).length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      {/* Header Banner */}
      <div className="card" style={{ backgroundColor: 'var(--accent-cream)', borderLeft: '5px solid var(--primary-medium)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '14px' }}>
          <div>
            <h2 style={{ color: 'var(--primary-dark)', margin: 0, fontSize: '1.6rem' }}>
              📑 Assignments &amp; Submissions
            </h2>
            <p style={{ color: 'var(--text-secondary)', marginTop: '4px', fontSize: '0.95rem' }}>
              View mentor assignments, upload PDF/DOCX solutions, and review marks and faculty feedback.
            </p>
          </div>
          <div style={{ display: 'flex', gap: '8px' }}>
            {['All', 'Pending', 'Completed'].map((tab) => (
              <button
                key={tab}
                type="button"
                className={filterStatus === tab ? 'btn-primary' : 'btn-secondary'}
                style={{ width: 'auto', padding: '6px 14px', fontSize: '0.85rem' }}
                onClick={() => setFilterStatus(tab)}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="dashboard-grid">
        <div className="card" style={{ borderTop: '4px solid #2563eb' }}>
          <div className="stat-card-lbl">📚 Total Assignments</div>
          <div className="stat-card-val">{assignments.length}</div>
        </div>
        <div className="card" style={{ borderTop: '4px solid #f59e0b' }}>
          <div className="stat-card-lbl">⏳ Pending Submission</div>
          <div className="stat-card-val">{pendingCount}</div>
        </div>
        <div className="card" style={{ borderTop: '4px solid #16a34a' }}>
          <div className="stat-card-lbl">✅ Submitted / Graded</div>
          <div className="stat-card-val">{completedCount}</div>
        </div>
      </div>

      {/* Assignments List */}
      {visibleAssignments.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
          No assignments found for this filter.
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {visibleAssignments.map((item) => {
            const sub = getSubmission(item.id);
            const isUploadingThis = selectedAssignmentId === item.id;

            return (
              <article
                key={item.id}
                className="card"
                style={{
                  borderLeft: `5px solid ${
                    sub?.status === 'Graded'
                      ? '#16a34a'
                      : sub?.status === 'Submitted'
                      ? '#2563eb'
                      : '#f59e0b'
                  }`,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '12px' }}>
                  <div style={{ flex: 1, minWidth: '240px' }}>
                    <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap', marginBottom: '6px' }}>
                      <span style={{ fontSize: '0.78rem', fontWeight: '700', padding: '3px 8px', borderRadius: '6px', backgroundColor: 'var(--primary-subtle)', color: 'var(--primary-medium)' }}>
                        {item.subject}
                      </span>
                      <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                        👨‍🏫 {item.mentorName}
                      </span>
                      <span style={{ fontSize: '0.78rem', color: '#b45309', fontWeight: '600' }}>
                        📅 Due: {item.dueDate}
                      </span>
                    </div>
                    <h3 style={{ margin: '4px 0 6px 0', color: 'var(--primary-dark)' }}>{item.title}</h3>
                    <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
                      {item.description}
                    </p>
                    {item.resourceUrl && (
                      <div style={{ marginTop: '8px' }}>
                        <a
                          href={item.resourceUrl}
                          target="_blank"
                          rel="noreferrer"
                          style={{ fontSize: '0.84rem', color: 'var(--primary-medium)', fontWeight: '600' }}
                        >
                          📎 View Attached Reference Resource ↗
                        </a>
                      </div>
                    )}
                  </div>

                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontWeight: '700', fontSize: '1.05rem', color: 'var(--primary-dark)' }}>
                      Max Marks: {item.maxMarks}
                    </div>
                    <span
                      className={`badge ${
                        sub?.status === 'Graded'
                          ? 'badge-excellent'
                          : sub?.status === 'Submitted'
                          ? 'badge-ontrack'
                          : 'badge-needs-support'
                      }`}
                      style={{ marginTop: '6px' }}
                    >
                      {sub ? sub.status : 'Pending'}
                    </span>
                  </div>
                </div>

                {/* Submission Details & Feedback */}
                {sub && (
                  <div
                    style={{
                      marginTop: '14px',
                      padding: '12px 14px',
                      borderRadius: '8px',
                      backgroundColor: '#f8fafc',
                      border: '1px solid var(--border-color)',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px', fontSize: '0.88rem' }}>
                      <span>📄 Submitted File: <strong>{sub.fileName}</strong> ({sub.fileSize})</span>
                      <span style={{ color: 'var(--text-muted)' }}>Submitted: {sub.submittedAt}</span>
                    </div>
                    {sub.studentNotes && (
                      <div style={{ marginTop: '6px', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                        <strong>Your Notes:</strong> {sub.studentNotes}
                      </div>
                    )}
                    {sub.status === 'Graded' && (
                      <div style={{ marginTop: '10px', padding: '10px 12px', backgroundColor: '#f0fdf4', border: '1px solid #86efac', borderRadius: '6px' }}>
                        <div style={{ fontWeight: '700', color: '#15803d', fontSize: '0.92rem' }}>
                          ✅ Marks Awarded: {sub.marksObtained} / {item.maxMarks}
                        </div>
                        <div style={{ fontSize: '0.88rem', color: '#166534', marginTop: '4px' }}>
                          💬 Mentor Feedback: "{sub.mentorFeedback}"
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Upload Form */}
                <div style={{ marginTop: '14px', paddingTop: '12px', borderTop: '1px solid var(--border-color)' }}>
                  {!isUploadingThis ? (
                    <button
                      type="button"
                      className={sub ? 'btn-secondary' : 'btn-primary'}
                      style={{ width: 'auto', fontSize: '0.86rem', padding: '8px 16px' }}
                      onClick={() => {
                        setSelectedAssignmentId(item.id);
                        setSelectedFile(null);
                        setFormError('');
                      }}
                    >
                      {sub ? '🔄 Re-upload Submission' : '📤 Upload Assignment (PDF / DOCX)'}
                    </button>
                  ) : (
                    <form onSubmit={(e) => handleSubmitFile(e, item.id)} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                      {formError && <div className="error-message" style={{ marginBottom: 0 }}>{formError}</div>}

                      <div>
                        <label className="form-label" htmlFor={`file-${item.id}`}>
                          Choose File (.pdf, .doc, .docx)
                        </label>
                        <input
                          id={`file-${item.id}`}
                          type="file"
                          accept=".pdf,.doc,.docx"
                          className="form-input"
                          onChange={handleFileChange}
                        />
                        {selectedFile && (
                          <div style={{ marginTop: '4px', fontSize: '0.82rem', color: '#16a34a', fontWeight: '600' }}>
                            ✓ Ready to upload: {selectedFile.name}
                          </div>
                        )}
                      </div>

                      <div>
                        <label className="form-label" htmlFor={`notes-${item.id}`}>
                          Submission Notes (Optional)
                        </label>
                        <input
                          id={`notes-${item.id}`}
                          type="text"
                          className="form-input"
                          placeholder="Add any comments for your mentor..."
                          value={notes}
                          onChange={(e) => setNotes(e.target.value)}
                        />
                      </div>

                      <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                        <button type="submit" className="btn-primary" style={{ width: 'auto' }} disabled={loading}>
                          {loading ? 'Uploading...' : '✅ Submit Assignment'}
                        </button>
                        <button
                          type="button"
                          className="btn-secondary"
                          onClick={() => {
                            setSelectedAssignmentId(null);
                            setFormError('');
                          }}
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default StudentAssignments;
