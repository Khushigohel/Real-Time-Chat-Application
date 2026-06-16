import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchProfileThunk, logout } from '../features/auth/authSlice';
import '../css/Profile.css';

const BackIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="15 18 9 12 15 6" />
  </svg>
);
const UserIcon = () => (
  <svg width="40" height="40" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
    <circle cx="12" cy="7" r="4" />
  </svg>
);
const LogoutIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
    <polyline points="16 17 21 12 16 7" />
    <line x1="21" y1="12" x2="9" y2="12" />
  </svg>
);

function Profile() {
  const dispatch  = useDispatch();
  const navigate  = useNavigate();
  const { user, loading } = useSelector((s) => s.auth);

  useEffect(() => {
    // Always fetch fresh profile on mount
    dispatch(fetchProfileThunk());
  }, [dispatch]);

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login', { replace: true });
  };

  const username  = user?.username  || '—';
  const email     = user?.email     || '—';
  const fullName  = user?.full_name || user?.first_name
    ? `${user?.first_name || ''} ${user?.last_name || ''}`.trim()
    : '—';
  const initials  = username.slice(0, 2).toUpperCase();
  const joined    = user?.date_joined
    ? new Date(user.date_joined).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
    : '—';

  return (
    <div className="profile-page">
      <div className="profile-card">

        {/* Back */}
        <button className="profile-back-btn" onClick={() => navigate('/dashboard')} aria-label="Back to Dashboard">
          <BackIcon /> Back
        </button>

        {/* Avatar */}
        <div className="profile-avatar-ring">
          {user?.avatar_url
            ? <img src={user.avatar_url} alt={username} style={{ width: 80, height: 80, borderRadius: '50%', objectFit: 'cover' }} />
            : <UserIcon />
          }
        </div>

        {/* Name & username */}
        <h1 className="profile-title">
          {loading ? 'Loading…' : (fullName !== '—' ? fullName : username)}
        </h1>
        <p className="profile-sub">@{username}</p>

        {/* Info card */}
        <div className="profile-info-card">
          <div className="profile-info-row">
            <span className="info-label">Username</span>
            <span className="info-value" style={{ letterSpacing: 0 }}>{username}</span>
          </div>
          <div className="profile-info-row">
            <span className="info-label">Email</span>
            <span className="info-value" style={{ letterSpacing: 0, fontSize: '0.83rem' }}>{email}</span>
          </div>
          {fullName && fullName !== '—' && (
            <div className="profile-info-row">
              <span className="info-label">Full Name</span>
              <span className="info-value" style={{ letterSpacing: 0 }}>{fullName}</span>
            </div>
          )}
          <div className="profile-info-row">
            <span className="info-label">Status</span>
            <span className="info-badge">● Active</span>
          </div>
          {joined !== '—' && (
            <div className="profile-info-row">
              <span className="info-label">Joined</span>
              <span className="info-value" style={{ letterSpacing: 0, fontSize: '0.82rem' }}>{joined}</span>
            </div>
          )}
        </div>

        {/* Logout */}
        <button
          className="profile-back-btn"
          onClick={handleLogout}
          style={{ alignSelf: 'stretch', justifyContent: 'center', marginTop: 8, color: '#dc2626', borderColor: '#fca5a5' }}
        >
          <LogoutIcon /> Logout
        </button>

      </div>
    </div>
  );
}

export default Profile;
