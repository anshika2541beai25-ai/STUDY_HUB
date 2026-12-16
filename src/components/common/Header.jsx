import React from 'react';
import { Link } from 'react-router-dom';
import { useLocker } from '../../context/LockerContext';
import { useData } from '../../context/DataContext';

/**
 * Header Component
 * Shows page title, mobile menu toggle, unread notifications badge,
 * student locker badge, and user profile pill.
 */
function Header({ user, title, onToggleSidebar }) {
  let totalLockerCount = 0;
  try {
    const { totalCount } = useLocker();
    totalLockerCount = totalCount;
  } catch {
    totalLockerCount = 0;
  }

  let unreadNotifCount = 0;
  try {
    const { notifications } = useData();
    const role = user?.role || 'Student';
    unreadNotifCount = notifications.filter(
      (n) => !n.isRead && (n.targetRole === role || n.targetRole === 'All')
    ).length;
  } catch {
    unreadNotifCount = 0;
  }

  const isStudent = user?.role === 'Student';
  const isParent = user?.role === 'Parent';
  const notifPath = isStudent
    ? '/student/notifications'
    : isParent
    ? '/parent/notifications'
    : '/mentor/announcements';

  const userInitial = user?.name ? user.name.charAt(0).toUpperCase() : 'U';

  return (
    <header className="header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        {onToggleSidebar && (
          <button
            type="button"
            className="mobile-menu-btn"
            onClick={onToggleSidebar}
            aria-label="Open navigation menu"
          >
            ☰
          </button>
        )}
        <h1 className="header-title" style={{ margin: 0 }}>{title}</h1>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
        {/* Notifications Pill */}
        {user && (
          <Link
            to={notifPath}
            style={{
              textDecoration: 'none',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              backgroundColor: unreadNotifCount > 0 ? '#fef2f2' : '#ffffff',
              color: unreadNotifCount > 0 ? '#dc2626' : 'var(--text-secondary)',
              border: `1px solid ${unreadNotifCount > 0 ? '#fca5a5' : 'var(--border-color)'}`,
              padding: '6px 12px',
              borderRadius: '20px',
              fontSize: '0.84rem',
              fontWeight: '600',
            }}
            title="View Notifications"
          >
            <span>🔔 Alerts</span>
            {unreadNotifCount > 0 && (
              <span
                style={{
                  backgroundColor: '#dc2626',
                  color: '#ffffff',
                  padding: '1px 7px',
                  borderRadius: '10px',
                  fontSize: '0.75rem',
                  fontWeight: 'bold',
                }}
              >
                {unreadNotifCount}
              </span>
            )}
          </Link>
        )}

        {/* Locker Cart Badge for Students */}
        {isStudent && (
          <Link
            to="/student/materials"
            style={{
              textDecoration: 'none',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              backgroundColor: totalLockerCount > 0 ? 'var(--primary-subtle)' : '#ffffff',
              color: totalLockerCount > 0 ? 'var(--primary-medium)' : 'var(--text-secondary)',
              border: `1px solid ${totalLockerCount > 0 ? '#93c5fd' : 'var(--border-color)'}`,
              padding: '6px 14px',
              borderRadius: '20px',
              fontSize: '0.85rem',
              fontWeight: '600',
              boxShadow: totalLockerCount > 0 ? '0 2px 8px rgba(37, 99, 235, 0.15)' : 'none',
            }}
            title="Open Study Materials Locker"
          >
            <span>🛒 Locker</span>
            <span
              style={{
                backgroundColor: totalLockerCount > 0 ? 'var(--primary-medium)' : '#94a3b8',
                color: '#ffffff',
                padding: '2px 7px',
                borderRadius: '10px',
                fontSize: '0.75rem',
                fontWeight: 'bold',
              }}
            >
              {totalLockerCount}
            </span>
          </Link>
        )}

        {/* User Badge */}
        {user && (
          <div
            className="user-badge"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              backgroundColor: '#ffffff',
              boxShadow: 'var(--shadow-sm)',
            }}
          >
            <div
              style={{
                width: '26px',
                height: '26px',
                borderRadius: '50%',
                background: 'linear-gradient(135deg, #2563eb, #1e40af)',
                color: '#ffffff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '0.8rem',
                fontWeight: 'bold',
              }}
            >
              {userInitial}
            </div>
            <span>{user.name}</span>
            <span style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.8rem', color: 'var(--primary-medium)', fontWeight: 'bold' }}>
              <span className="pulse-dot" style={{ width: '6px', height: '6px' }}></span>
              {user.role}
            </span>
          </div>
        )}
      </div>
    </header>
  );
}

export default Header;
