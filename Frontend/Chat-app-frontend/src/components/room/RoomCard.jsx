import React, { useState, useCallback } from 'react';
import '../../css/RoomCard.css';

/**
 * RoomCard — sidebar room list item
 * Props: room, selected, onClick
 */
function RoomCard({ room, selected, onClick }) {
  const [hovered, setHovered] = useState(false);

  // For direct rooms the backend returns an email as display_name.
  // Strip the @domain part so only the username is shown.
  const rawName = room.display_name || room.name || "Direct Chat";
  const roomName =
    room.room_type === 'direct' && rawName.includes('@')
      ? rawName.split('@')[0]
      : rawName;
  const initials = roomName.slice(0, 2).toUpperCase();

  return (
    <button
      className={`room-card${selected ? ' room-card--selected' : ''}`}
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      aria-current={selected ? 'page' : undefined}
      aria-label={`${roomName}${room.unread ? `, ${room.unread} unread` : ''}`}
    >
      {/* Avatar */}
      <div className="rc-avatar-wrap">
        {room.avatar ? (
          <img className="rc-avatar-img" src={room.avatar} alt={roomName} />
        ) : (
          <span className="rc-avatar-initials">{initials}</span>
        )}
        {room.is_online && (
          <span className="rc-online-dot" aria-label="Online" />
        )}
      </div>

      {/* Content */}
      <div className="rc-body">
        <div className="rc-row-top">
          <span className="rc-name">
            {room.room_type === 'group' ? '#' : ''}{roomName}
          </span>
          <span className="rc-time">
            {room.updated_at
              ? new Date(room.updated_at).toLocaleDateString()
              : ''}
          </span>
        </div>
        <div className="rc-row-bottom">
          <span className="rc-preview">
            {room.description || 'No messages yet'}
          </span>
          {room.unread_count > 0 && (
            <span className="rc-badge" aria-label={`${room.unread_count} unread`}>
              {room.unread_count > 99 ? '99+' : room.unread_count}
            </span>
          )}
        </div>
      </div>
    </button>
  );
}

export default RoomCard;
