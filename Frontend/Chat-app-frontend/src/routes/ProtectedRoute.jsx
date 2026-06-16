import React from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';

/**
 * ProtectedRoute
 * ──────────────
 * Checks for a valid JWT access token in localStorage.
 * - Token found  → renders the child route (<Outlet />)
 * - Token missing → redirects to /login, preserving the
 *   attempted URL in `state.from` so Login can redirect back.
 */
function ProtectedRoute() {
  const token    = localStorage.getItem('access');
  const location = useLocation();

  if (!token) {
    return (
      <Navigate
        to="/login"
        state={{ from: location }}
        replace
      />
    );
  }

  return <Outlet />;
}

export default ProtectedRoute;
