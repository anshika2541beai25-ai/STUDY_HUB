import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { BrandLogo, LogoutIcon } from './Icons';

/**
 * Sidebar Component with responsive mobile drawer support.
 */
function Sidebar({ navItems, isOpen = false, onClose }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { logout } = useAuth();

  const handleNavigate = (path) => {
    navigate(path);
    if (onClose) onClose();
  };

  return (
    <>
      {isOpen && <div className="sidebar-backdrop" onClick={onClose} />}
      <aside className={`sidebar ${isOpen ? 'open' : ''}`}>
        <div className="sidebar-brand">
          <div style={{ color: 'var(--primary-light)', display: 'flex', alignItems: 'center' }}>
            <BrandLogo size={32} />
          </div>
          <div style={{ letterSpacing: '0.5px' }}>StudySphere</div>
          <button
            type="button"
            className="sidebar-close-btn"
            onClick={onClose}
            aria-label="Close navigation menu"
          >
            ✕
          </button>
        </div>

        <nav className="sidebar-nav">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`nav-item ${location.pathname === item.path ? 'active' : ''}`}
              onClick={() => handleNavigate(item.path)}
              style={{ padding: '10px 14px' }}
            >
              <span style={{ display: 'inline-flex', alignItems: 'center', opacity: location.pathname === item.path ? 1 : 0.85 }}>
                {item.icon}
              </span>
              <span>{item.label}</span>
            </button>
          ))}

          <button type="button" className="nav-item logout" onClick={logout}>
            <span style={{ display: 'inline-flex', alignItems: 'center' }}>
              <LogoutIcon size={18} />
            </span>
            <span>Logout</span>
          </button>
        </nav>
      </aside>
    </>
  );
}

export default Sidebar;
