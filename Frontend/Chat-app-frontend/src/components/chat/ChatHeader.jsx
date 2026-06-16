import React, { useState } from 'react';
import '../../css/ChatRoom.css';

const BackIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
    <polyline points="15 18 9 12 15 6" />
  </svg>
);
const SearchIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
    <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
  </svg>
);
const MoreIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <circle cx="12" cy="5" r="1" fill="currentColor" /><circle cx="12" cy="12" r="1" fill="currentColor" /><circle cx="12" cy="19" r="1" fill="currentColor" />
  </svg>
);

function ChatHeader({ room, members, wsConnected, currentUser, onBack }) {
  const [menuOpen, setMenuOpen] = useState(false);

  // For direct rooms the backend uses display_name (often an email).
  // Strip the @domain part so only the username is shown.
  const rawName = room?.display_name || room?.name || 'Loading…';
  const name =
    room?.room_type === 'direct' && rawName.includes('@')
      ? rawName.split('@')[0]
      : rawName;

  const initials = name.slice(0, 2).toUpperCase();

  // Subtitle: group shows member count; direct shows "Direct message"
  const subtitle = wsConnected
    ? room?.room_type === 'direct'
      ? 'Direct message'
      : `${members?.length || 0} members`
    : 'Connecting…';

  return (
    <div className="chat-header">
      {/* Left */}
      <div className="chat-header-left">
        <button className="chat-back-btn" onClick={onBack} aria-label="Back">
          <BackIcon />
        </button>

        <div className="chat-header-avatar">
          {room?.avatar ? (
            <img
              src={room.avatar}
              alt={name}
              className="chat-header-avatar-img"
            />
          ) : (
            <span className="chat-header-avatar-text">
              {initials}
            </span>
          )}
        </div>

        <div className="chat-header-info">
          <h2 className="chat-header-name">
            {room?.room_type === 'group' ? '#' : ''}
            {name}
          </h2>
          <p className="chat-header-status">
            <span className={`chat-ws-dot${wsConnected ? ' ws-dot--on' : ''}`} aria-hidden="true" />
            {subtitle}
          </p>
        </div>
      </div>

      {/* Right actions */}
      <div className="chat-header-actions">
        <button className="chat-header-btn" aria-label="Search in chat">
          <SearchIcon />
        </button>
        <div className="chat-header-more-wrap">
          <button
            className="chat-header-btn"
            onClick={() => setMenuOpen((v) => !v)}
            aria-label="More options"
          >
            <MoreIcon />
          </button>
          {menuOpen && (
            <div className="chat-more-menu" role="menu">
              <button role="menuitem" onClick={() => setMenuOpen(false)}>Room Info</button>
              <button role="menuitem" onClick={() => setMenuOpen(false)}>Search Messages</button>
              <button role="menuitem" className="menu-danger" onClick={() => setMenuOpen(false)}>Leave Room</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default ChatHeader;
