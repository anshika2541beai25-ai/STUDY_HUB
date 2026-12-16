import React, { useState } from 'react';
import { useData } from '../../context/DataContext';
import Toast from '../common/Toast';

/**
 * MentorAnnouncements Component
 * Lets mentors publish announcements and notifications for Students, Parents, or All users.
 */
function MentorAnnouncements() {
  const { notifications, createAnnouncement } = useData();

  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [targetRole, setTargetRole] = useState('Student');
  const [category, setCategory] = useState('Announcement');
  const [error, setError] = useState('');
  const [toast, setToast] = useState(null);

  const handlePublish = async (e) => {
    e.preventDefault();
    if (title.trim().length < 3) {
      setError('Announcement title must be at least 3 characters.');
      return;
    }
    if (message.trim().length < 8) {
      setError('Message must be at least 8 characters.');
      return;
    }
    setError('');

    await createAnnouncement({
      title: title.trim(),
      message: message.trim(),
      targetRole,
      category,
    });

    setTitle('');
    setMessage('');
    setToast({ message: `Announcement sent to ${targetRole}!`, type: 'success' });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      <div className="card" style={{ backgroundColor: 'var(--accent-cream)', borderLeft: '5px solid var(--primary-medium)' }}>
        <h2 style={{ color: 'var(--primary-dark)', margin: 0, fontSize: '1.6rem' }}>
          📢 Announcements &amp; Notifications
        </h2>
        <p style={{ color: 'var(--text-secondary)', marginTop: '4px', fontSize: '0.95rem' }}>
          Send academic updates, assignment reminders, quiz alerts, and important notices directly to student and parent notification centers.
        </p>
      </div>

      {/* Create Announcement Form */}
      <section className="card">
        <h3 style={{ margin: '0 0 14px 0', color: 'var(--primary-dark)' }}>✉️ Broadcast New Announcement</h3>
        {error && <div className="error-message">{error}</div>}
        <form onSubmit={handlePublish} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '14px' }}>
            <div>
              <label className="form-label" htmlFor="ann-title">Title</label>
              <input
                id="ann-title"
                type="text"
                className="form-input"
                placeholder="e.g. DBMS Sessional Test 2 Syllabus"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>
            <div>
              <label className="form-label" htmlFor="ann-audience">Recipient Group</label>
              <select id="ann-audience" className="form-select" value={targetRole} onChange={(e) => setTargetRole(e.target.value)}>
                <option value="Student">Students Only</option>
                <option value="Parent">Parents Only</option>
                <option value="All">All (Students &amp; Parents)</option>
              </select>
            </div>
            <div>
              <label className="form-label" htmlFor="ann-cat">Category</label>
              <select id="ann-cat" className="form-select" value={category} onChange={(e) => setCategory(e.target.value)}>
                <option value="Announcement">General Announcement</option>
                <option value="Assignment">Assignment Update</option>
                <option value="Quiz">Quiz Alert</option>
                <option value="Attendance">Attendance Reminder</option>
                <option value="Marks">Marks / Result Notice</option>
              </select>
            </div>
          </div>

          <div>
            <label className="form-label" htmlFor="ann-msg">Announcement Details</label>
            <textarea
              id="ann-msg"
              className="form-textarea"
              rows="3"
              placeholder="Write the full announcement message..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            />
          </div>

          <div>
            <button type="submit" className="btn-primary" style={{ width: 'auto' }}>
              🚀 Send Notification
            </button>
          </div>
        </form>
      </section>

      {/* Sent Announcements Feed */}
      <section className="card">
        <h3 style={{ margin: '0 0 14px 0', color: 'var(--primary-dark)' }}>
          📋 Recent Notifications &amp; Announcements ({notifications.length})
        </h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {notifications.map((n) => (
            <div key={n.id} style={{ padding: '12px 14px', backgroundColor: '#f8fafc', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px', marginBottom: '4px' }}>
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                  <span className="badge badge-ontrack">{n.category}</span>
                  <span style={{ fontSize: '0.78rem', fontWeight: '700', color: 'var(--text-secondary)' }}>To: {n.targetRole}</span>
                </div>
                <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{n.createdAt}</span>
              </div>
              <strong style={{ color: 'var(--primary-dark)' }}>{n.title}</strong>
              <p style={{ margin: '4px 0 0 0', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>{n.message}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

export default MentorAnnouncements;
