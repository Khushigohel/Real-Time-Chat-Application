import React from 'react';
import { Link } from 'react-router-dom';
import '../css/NotFound.css';

function NotFound() {
  return (
    <div className="notfound-page">
      <div className="notfound-card">
        <div className="notfound-code" aria-hidden="true">404</div>
        <h1 className="notfound-title">Page not found</h1>
        <p className="notfound-sub">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <Link to="/dashboard" className="notfound-btn">
          ← Go to Dashboard
        </Link>
      </div>
    </div>
  );
}

export default NotFound;
