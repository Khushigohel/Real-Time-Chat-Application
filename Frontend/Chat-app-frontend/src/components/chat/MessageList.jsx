import React, { useEffect, useRef } from 'react';
import MessageBubble from './MessageBubble';
import TypingIndicator from './TypingIndicator';
import EmptyState from '../common/EmptyState';
import '../../css/ChatRoom.css';

const ChatEmptyIcon = () => (
  <svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round">
    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
    <line x1="9" y1="10" x2="15" y2="10" /><line x1="9" y1="13" x2="13" y2="13" />
  </svg>
);

function formatDate(dateStr) {
  const d = new Date(dateStr);
  const today = new Date();
  const yesterday = new Date(today); yesterday.setDate(today.getDate() - 1);
  if (d.toDateString() === today.toDateString()) return 'Today';
  if (d.toDateString() === yesterday.toDateString()) return 'Yesterday';
  return d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
}

function MessageList({ messages = [], currentUserId, typingUsers = [] }) {
  const bottomRef = useRef(null);

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, typingUsers]);

  if (messages.length === 0 && !typingUsers.length) {
    return (
      <div className="msg-list-empty">
        <EmptyState
          icon={<ChatEmptyIcon />}
          title="No messages yet"
          subtitle="Be the first to send a message in this room!"
        />
      </div>
    );
  }

  // Group messages by date
  const grouped = [];
  let lastDate = null;
  messages.forEach((msg) => {
    const msgDate = formatDate(msg.created_at || msg.timestamp);
    if (msgDate !== lastDate) {
      grouped.push({ type: 'separator', label: msgDate, id: `sep-${msgDate}` });
      lastDate = msgDate;
    }
    grouped.push({ type: 'message', msg });
  });

  return (
    <div className="msg-list" role="log" aria-live="polite" aria-label="Messages">
      {grouped.map((item) =>
        item.type === 'separator' ? (
          <div key={item.id} className="msg-date-separator">
            <span>{item.label}</span>
          </div>
        ) : (
          <MessageBubble
            key={item.msg.id}
            message={item.msg}
            isOwn={item.msg.sender === currentUserId}
          />
        )
      )}

      {typingUsers.length > 0 && (
        <TypingIndicator users={typingUsers} />
      )}

      <div ref={bottomRef} aria-hidden="true" />
    </div>
  );
}

export default MessageList;
