import React, { useState } from 'react';
import FilePreview from './FilePreview';
import '../../css/MessageBubble.css';

function formatTime(dateStr) {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
}

const ReadIcon = ({ read }) => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={read ? '#22c55e' : 'currentColor'} strokeWidth="2.5" strokeLinecap="round">
    {read
      ? <><polyline points="20 6 9 17 4 12" /><polyline points="20 6 9 17 4 12" transform="translate(4,0)" /></>
      : <polyline points="20 6 9 17 4 12" />
    }
  </svg>
);
const EditIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
  </svg>
);
const DeleteIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <polyline points="3 6 5 6 21 6" /><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
    <path d="M10 11v6" /><path d="M14 11v6" />
  </svg>
);
const ReplyIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <polyline points="9 17 4 12 9 7" /><path d="M20 18v-2a4 4 0 0 0-4-4H4" />
  </svg>
);

function MessageBubble({ message, isOwn }) {
  const [hover, setHover] = useState(false);

  const sender = message.sender;
  const senderName =
    message.sender_name ||
    message.sender_email?.split('@')[0] ||
    'Unknown';

  const initials = senderName
    .substring(0, 2)
    .toUpperCase();
  const time = formatTime(message.created_at || message.timestamp);
  const isRead = message.read_by?.length > 0;

  return (
    <div
      className={`bubble-wrap${isOwn ? ' bubble-wrap--own' : ''}`}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
    >
      {/* Avatar — incoming only */}
      {!isOwn && (
        <div className="bubble-avatar" aria-hidden="true">
          {sender?.avatar_url
            ? <img src={sender.avatar_url} alt={sender.username} />
            : <span>{initials}</span>
          }
        </div>
      )}

      <div className={`bubble-content${isOwn ? ' bubble-content--own' : ''}`}>
        {/* Sender name — incoming only */}
        {!isOwn && (
          <p className="bubble-sender">
            {message.sender_name || 'Unknown'}
          </p>
        )}

        {/* Bubble */}
        <div className={`bubble${isOwn ? ' bubble--own' : ''}`}>
          {message.file && <FilePreview file={message.file} />}
          {message.content && (
            <p className="bubble-text">{message.content}</p>
          )}
          {message.is_edited && <span className="bubble-edited">(edited)</span>}
        </div>

        {/* Meta row */}
        <div className={`bubble-meta${isOwn ? ' bubble-meta--own' : ''}`}>
          <span className="bubble-time">{time}</span>
          {isOwn && <ReadIcon read={isRead} />}
        </div>
      </div>

      {/* Action bar */}
      {hover && (
        <div className={`bubble-actions${isOwn ? ' bubble-actions--own' : ''}`} role="toolbar" aria-label="Message actions">
          <button className="bubble-action-btn" aria-label="Reply"><ReplyIcon /></button>
          {isOwn && (
            <>
              <button className="bubble-action-btn" aria-label="Edit"><EditIcon /></button>
              <button className="bubble-action-btn bubble-action-btn--danger" aria-label="Delete"><DeleteIcon /></button>
            </>
          )}
        </div>
      )}
    </div>
  );
}

export default MessageBubble;
