import React, { useState, useRef, useCallback, useEffect } from 'react';
import '../../css/MessageInput.css';

const EmojiIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
    <circle cx="12" cy="12" r="10"/>
    <path d="M8 13s1.5 2 4 2 4-2 4-2"/>
    <line x1="9" y1="9" x2="9.01" y2="9"/>
    <line x1="15" y1="9" x2="15.01" y2="9"/>
  </svg>
);
const AttachIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
    <path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48"/>
  </svg>
);
const SendIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
    <line x1="22" y1="2" x2="11" y2="13"/>
    <polygon points="22 2 15 22 11 13 2 9 22 2"/>
  </svg>
);
const CloseIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
    <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
  </svg>
);

const TYPING_DEBOUNCE = 1500;

function MessageInput({ onSend, onTyping, onStopTyping, disabled = false, wsConnected = true }) {
  const [text,        setText]        = useState('');
  const [filePreview, setFilePreview] = useState(null);   // { file, url }
  const fileInputRef  = useRef(null);
  const textareaRef   = useRef(null);
  const typingTimer   = useRef(null);

  /* Auto-resize textarea */
  useEffect(() => {
    const ta = textareaRef.current;
    if (!ta) return;
    ta.style.height = 'auto';
    ta.style.height = `${Math.min(ta.scrollHeight, 140)}px`;
  }, [text]);

  const handleChange = (e) => {
    setText(e.target.value);
    // Typing events
    onTyping?.();
    clearTimeout(typingTimer.current);
    typingTimer.current = setTimeout(() => onStopTyping?.(), TYPING_DEBOUNCE);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleSend = useCallback(() => {
    const trimmed = text.trim();
    if (!trimmed && !filePreview) return;
    onSend?.(trimmed, filePreview?.file || null);
    setText('');
    setFilePreview(null);
    onStopTyping?.();
    clearTimeout(typingTimer.current);
  }, [text, filePreview, onSend, onStopTyping]);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setFilePreview({ file, url, name: file.name });
    e.target.value = '';
  };

  const clearFile = () => {
    if (filePreview?.url) URL.revokeObjectURL(filePreview.url);
    setFilePreview(null);
  };

  const canSend = (text.trim() || filePreview) && !disabled;

  return (
    <div className="msg-input-area">
      {/* File preview strip */}
      {filePreview && (
        <div className="msg-file-strip">
          {filePreview.file.type.startsWith('image/') ? (
            <img className="msg-file-thumb" src={filePreview.url} alt="preview" />
          ) : (
            <span className="msg-file-name">{filePreview.name}</span>
          )}
          <button className="msg-file-remove" onClick={clearFile} aria-label="Remove file">
            <CloseIcon />
          </button>
        </div>
      )}

      <div className="msg-input-row">
        {/* Emoji (placeholder — hookable with emoji picker) */}
        <button className="msg-icon-btn" aria-label="Emoji" disabled={disabled}>
          <EmojiIcon />
        </button>

        {/* File attach */}
        <button
          className="msg-icon-btn"
          aria-label="Attach file"
          disabled={disabled}
          onClick={() => fileInputRef.current?.click()}
        >
          <AttachIcon />
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*,.pdf,.doc,.docx,.txt"
          style={{ display: 'none' }}
          onChange={handleFileChange}
        />

        {/* Text input */}
        <textarea
          ref={textareaRef}
          className="msg-textarea"
          placeholder={disabled ? 'Connecting…' : 'Type a message…'}
          value={text}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          disabled={disabled}
          rows={1}
          aria-label="Message input"
        />

        {/* Send */}
        <button
          className={`msg-send-btn${canSend ? ' msg-send-btn--active' : ''}`}
          onClick={handleSend}
          disabled={!canSend}
          aria-label="Send message"
        >
          <SendIcon />
        </button>
      </div>
    </div>
  );
}

export default MessageInput;
