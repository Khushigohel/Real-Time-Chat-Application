import React from 'react';
import '../../css/Common.css';

/**
 * FilePreview — renders image, PDF, or generic file attachment
 * Props: file { url, name, size, type }
 */
function FilePreview({ file }) {
  if (!file?.url) return null;
  const isImage = /\.(jpg|jpeg|png|gif|webp|svg)$/i.test(file.name);
  const isPdf   = /\.pdf$/i.test(file.name);

  const formatSize = (bytes) => {
    if (!bytes) return '';
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1048576) return `${(bytes/1024).toFixed(1)} KB`;
    return `${(bytes/1048576).toFixed(1)} MB`;
  };

  if (isImage) {
    return (
      <div className="file-preview">
        <img
          className="file-preview-img"
          src={file.url}
          alt={file.name}
          onClick={() => window.open(file.url, '_blank')}
          loading="lazy"
        />
      </div>
    );
  }

  return (
    <div className="file-preview">
      <div className="file-preview-doc">
        <div className="file-preview-doc-icon" aria-hidden="true">
          {isPdf ? (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
              <polyline points="14 2 14 8 20 8"/>
            </svg>
          ) : (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/>
              <polyline points="13 2 13 9 20 9"/>
            </svg>
          )}
        </div>
        <div className="file-preview-doc-info">
          <p className="file-preview-doc-name">{file.name}</p>
          {file.size && <p className="file-preview-doc-size">{formatSize(file.size)}</p>}
        </div>
        <a href={file.url} download={file.name} className="file-preview-download" aria-label="Download file">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
            <polyline points="7 10 12 15 17 10"/>
            <line x1="12" y1="15" x2="12" y2="3"/>
          </svg>
        </a>
      </div>
    </div>
  );
}

export default FilePreview;
