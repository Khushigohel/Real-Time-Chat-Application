import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { logout } from '../../features/auth/authSlice';
import '../../css/Navbar.css';

const BellIcon = () => (
  <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
    <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/>
    <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
  </svg>
);
const LogoutIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
    <polyline points="16 17 21 12 16 7"/>
    <line x1="21" y1="12" x2="9" y2="12"/>
  </svg>
);
const MenuIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <line x1="3" y1="6"  x2="21" y2="6"/>
    <line x1="3" y1="12" x2="21" y2="12"/>
    <line x1="3" y1="18" x2="21" y2="18"/>
  </svg>
);

function Navbar({ onMenuClick, pageTitle = 'Dashboard' }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const user     = useSelector((s) => s.auth?.user);

  const username = user?.username || user?.full_name || 'User';
  const initials = username.slice(0, 2).toUpperCase();

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login', { replace: true });
  };

  return (
    <header className="navbar" aria-label="Top navigation">
      <div className="navbar-left">
        <button className="navbar-menu-btn" onClick={onMenuClick} aria-label="Toggle sidebar">
          <MenuIcon />
        </button>
        <h1 className="navbar-title">{pageTitle}</h1>
      </div>

      <div className="navbar-right">
        {/* Notification bell */}
        <button className="navbar-icon-btn" aria-label="Notifications">
          <BellIcon />
          <span className="navbar-notif-dot" aria-hidden="true" />
        </button>

        {/* Avatar + name */}
        <button
          className="navbar-avatar-btn"
          onClick={() => navigate('/profile')}
          aria-label="Go to profile"
        >
          <span className="navbar-avatar" aria-hidden="true">{initials}</span>
          <span className="navbar-username">{username}</span>
        </button>

        {/* Logout */}
        <button className="navbar-logout-btn" onClick={handleLogout} aria-label="Logout">
          <LogoutIcon />
          <span className="navbar-logout-label">Logout</span>
        </button>
      </div>
    </header>
  );
}

export default Navbar;
