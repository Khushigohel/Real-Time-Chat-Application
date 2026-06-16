import React from 'react';
import '../../css/Common.css';

/**
 * TypingIndicator — animated "..." dots when someone is typing
 * Props: users — string[] of usernames currently typing
 */
function TypingIndicator({ users = [] }) {
  if (!users.length) return null;

  const label = users.length === 1
    ? `${users[0]} is typing`
    : users.length === 2
      ? `${users[0]} and ${users[1]} are typing`
      : 'Several people are typing';

  return (
    <div className="typing-indicator" aria-live="polite" aria-label={label}>
      <div className="typing-avatar" aria-hidden="true">
        {users[0]?.slice(0,1).toUpperCase()}
      </div>
      <div className="typing-bubble" aria-hidden="true">
        <span className="typing-dot" />
        <span className="typing-dot" />
        <span className="typing-dot" />
      </div>
      <span className="typing-label">{label}…</span>
    </div>
  );
}

export default TypingIndicator;
