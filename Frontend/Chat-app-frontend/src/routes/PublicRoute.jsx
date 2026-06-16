import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';

/**
 * PublicRoute
 * ───────────
 * Prevents already-authenticated users from visiting
 * Login / Register pages — redirects them to /dashboard.
 * - Token found   → redirect to /dashboard
 * - Token missing → renders the child route (<Outlet />)
 */
function PublicRoute() {
  const token = localStorage.getItem('access');

  if (token) {
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
}

export default PublicRoute;
