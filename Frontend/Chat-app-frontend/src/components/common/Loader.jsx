import React from 'react';
import '../../css/Common.css';

/**
 * Loader — full-screen or inline spinner
 * Props: size ('sm'|'md'|'lg'), fullscreen (bool), text (string)
 */
function Loader({ size = 'md', fullscreen = false, text = '' }) {
  if (fullscreen) {
    return (
      <div className="loader-fullscreen" role="status" aria-label="Loading">
        <div className={`loader-ring loader-ring--${size}`} />
        {text && <p className="loader-text">{text}</p>}
      </div>
    );
  }
  return (
    <span className="loader-inline" role="status" aria-label="Loading">
      <span className={`loader-ring loader-ring--${size}`} />
    </span>
  );
}

export default Loader;
