import React, { useState } from 'react';
import { useData } from '../../context/DataContext';
import Toast from './Toast';

/**
 * NotificationCenter Component
 * Shared across Student and Parent dashboards.
 * Displays assignment updates, quiz alerts, marks updates, mentor feedback,
 * attendance alerts, and college announcements with mark-as-read support.
 */
function NotificationCenter({ role = 'Student' }) {
  const { notifications, markNotificationRead, markAllNotificationsRead } = useData();
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [onlyUnread, setOnlyUnread] = useState(false);
  const [toast, setToast] = useState(null);

  const roleNotifications = notifications.filter(
    (n) => n.targetRole === role || n.targetRole === 'All'
  );

  const categories = ['All', 'Assignment', 'Quiz', 'Marks', 'Feedback', 'Attendance', 'Announcement'];

  const filtered = roleNotifications.filter((n) => {
    const matchCategory = categoryFilter === 'All' || n.category === categoryFilter;
    const matchRead = !onlyUnread || !n.isRead;
    return matchCategory && matchRead;
  });

  const unreadCount = roleNotifications.filter((n) => !n.isRead).length;

  const handleMarkAll = async () => {
    await markAllNotificationsRead(role);
    setToast({ message: 'All notifications marked as read.', type: 'success' });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      <div className="card" style={{ backgroundColor: 'var(--accent-cream)', borderLeft: '5px solid var(--primary-medium)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '14px' }}>
          <div>
            <h2 style={{ color: 'var(--primary-dark)', margin: 0, fontSize: '1.6rem' }}>
              🔔 {role} Notification &amp; Alert Center
            </h2>
            <p style={{ color: 'var(--text-secondary)', marginTop: '4px', fontSize: '0.95rem' }}>
              Stay updated on assignments, quizzes, marks, mentor feedback, attendance alerts, and deadlines.
            </p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span className="badge badge-ontrack">{unreadCount} Unread</span>
            <button
              type="button"
              className="btn-secondary"
              disabled={unreadCount === 0}
              onClick={handleMarkAll}
            >
              ✓ Mark All Read
            </button>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="card" style={{ padding: '16px 20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                className={categoryFilter === cat ? 'btn-primary' : 'btn-secondary'}
                style={{ width: 'auto', padding: '6px 12px', fontSize: '0.82rem' }}
                onClick={() => setCategoryFilter(cat)}
              >
                {cat}
              </button>
            ))}
          </div>

          <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.88rem', cursor: 'pointer', fontWeight: '600' }}>
            <input
              type="checkbox"
              checked={onlyUnread}
              onChange={(e) => setOnlyUnread(e.target.checked)}
              style={{ width: '16px', height: '16px' }}
            />
            Show Unread Only
          </label>
        </div>
      </div>

      {/* Notification List */}
      {filtered.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '44px', color: 'var(--text-muted)' }}>
          <div style={{ fontSize: '2.4rem', marginBottom: '8px' }}>📭</div>
          <p style={{ margin: 0 }}>No notifications match this filter.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {filtered.map((item) => (
            <div
              key={item.id}
              className="card"
              style={{
                borderLeft: `5px solid ${item.isRead ? '#cbd5e1' : 'var(--primary-medium)'}`,
                backgroundColor: item.isRead ? '#ffffff' : '#f8fafc',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '12px',
              }}
            >
              <div style={{ flex: 1, minWidth: '240px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '6px' }}>
                  <span
                    style={{
                      fontSize: '0.75rem',
                      fontWeight: '700',
                      padding: '2px 8px',
                      borderRadius: '6px',
                      backgroundColor: 'var(--primary-subtle)',
                      color: 'var(--primary-medium)',
                    }}
                  >
                    {item.category}
                  </span>
                  {!item.isRead && (
                    <span style={{ fontSize: '0.72rem', fontWeight: '700', color: '#dc2626' }}>
                      ● NEW
                    </span>
                  )}
                  <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{item.createdAt}</span>
                </div>
                <h4 style={{ margin: '0 0 4px 0', color: 'var(--primary-dark)', fontSize: '1.02rem' }}>
                  {item.title}
                </h4>
                <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                  {item.message}
                </p>
              </div>

              {!item.isRead ? (
                <button
                  type="button"
                  className="btn-secondary"
                  style={{ fontSize: '0.82rem', padding: '6px 12px' }}
                  onClick={() => markNotificationRead(item.id)}
                >
                  Mark Read
                </button>
              ) : (
                <span style={{ fontSize: '0.8rem', color: '#16a34a', fontWeight: '600' }}>✓ Read</span>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default NotificationCenter;
