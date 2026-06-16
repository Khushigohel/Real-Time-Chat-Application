import React, { useState, useCallback, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { loginThunk, clearAuthError } from '../features/auth/authSlice';
import '../css/Login.css';

/* ─────────────────────────────────────────
   SVG Icon helpers (inline — no deps)
───────────────────────────────────────── */
const Icon = {
  Chat: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
      <circle cx="9" cy="10" r="1" fill="currentColor" stroke="none" />
      <circle cx="12" cy="10" r="1" fill="currentColor" stroke="none" />
      <circle cx="15" cy="10" r="1" fill="currentColor" stroke="none" />
    </svg>
  ),
  User: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  ),
  Lock: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
    </svg>
  ),
  Eye: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  ),
  EyeOff: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
      <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
      <line x1="1" y1="1" x2="23" y2="23" />
    </svg>
  ),
  AlertCircle: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <line x1="12" y1="8" x2="12" y2="12" />
      <line x1="12" y1="16" x2="12.01" y2="16" />
    </svg>
  ),
};

/* ─────────────────────────────────────────
   Validators
───────────────────────────────────────── */
function validate(fields) {
  const errs = {};
  if (!fields.identifier.trim())
    errs.identifier = 'Username or email is required.';

  // if (!fields.password)
  //   errs.password = 'Password is required.';
  // else if (fields.password.length < 6)
  //   errs.password = 'Password must be at least 6 characters.';

  return errs;
}

/* ─────────────────────────────────────────
   Sub-components
───────────────────────────────────────── */
function FieldError({ msg }) {
  if (!msg) return null;
  return (
    <span className="login-field-error" role="alert">
      <Icon.AlertCircle /> {msg}
    </span>
  );
}

/* ─────────────────────────────────────────
   Main Login Component
───────────────────────────────────────── */
function Login() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error: reduxError, loggedIn } = useSelector((s) => s.auth);

  const [fields, setFields] = useState({
    identifier: '',   // username or email
    password: '',
    remember: false,
  });
  const [errors, setErrors] = useState({});
  const [showPwd, setShowPwd] = useState(false);
  const [globalErr, setGlobalErr] = useState('');

  /* ── Redirect after successful login ── */
  useEffect(() => {
    if (loggedIn) navigate('/dashboard', { replace: true });
  }, [loggedIn, navigate]);

  /* ── Sync Redux errors → local state ── */
  useEffect(() => {
    if (!reduxError) return;
    // DRF detail error (wrong credentials) or field-level
    const fieldMap = {
      username: 'identifier',
      email: 'identifier',
      password: 'password',
    };
    const fieldErrs = {};
    let hasFieldErr = false;
    Object.entries(reduxError).forEach(([key, msgs]) => {
      if (fieldMap[key]) {
        fieldErrs[fieldMap[key]] = Array.isArray(msgs) ? msgs[0] : msgs;
        hasFieldErr = true;
      }
    });
    if (hasFieldErr) {
      setErrors((prev) => ({ ...prev, ...fieldErrs }));
    } else {
      setGlobalErr(
        reduxError?.detail ||
        reduxError?.non_field_errors?.[0] ||
        'Invalid credentials. Please try again.'
      );
    }
  }, [reduxError]);

  /* field change */
  const handleChange = useCallback((e) => {
    const { name, value, type, checked } = e.target;
    setFields((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
    setErrors((prev) => ({ ...prev, [name]: '' }));
    setGlobalErr('');
    dispatch(clearAuthError());
  }, [dispatch]);

  /* submit */
  const handleSubmit = (e) => {
    e.preventDefault();
    const errs = validate(fields);
    if (Object.keys(errs).length) {
      setErrors(errs);
      return;
    }
    setGlobalErr('');

    // Detect whether identifier is email or username
    const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.identifier.trim());
    const payload = isEmail
      ? { email: fields.identifier.trim(), password: fields.password }
      : { username: fields.identifier.trim(), password: fields.password };

    dispatch(loginThunk(payload));
  };

  return (
    <div className="login-page">
      <div className="login-card" role="main">

        {/* ── Icon / Illustration Area ── */}
        <div className="login-icon-area">
          <div className="login-icon-ring">
            <div className="login-icon-dots" aria-hidden="true" />
            <Icon.Chat />
          </div>
          <h1 className="login-title">Welcome back</h1>
          <p className="login-subtitle">Sign in to continue your conversations.</p>
        </div>

        {/* ── Global Error Banner ── */}
        {globalErr && (
          <div className="login-error-banner" role="alert">
            <Icon.AlertCircle /> {globalErr}
          </div>
        )}

        {/* ── Form ── */}
        <form className="login-form" onSubmit={handleSubmit} noValidate>

          {/* Username or Email */}
          <div className="login-field-group">
            <label className="login-field-label" htmlFor="login-identifier">
              Username or Email
            </label>
            <div className="login-input-wrapper">
              <span className="login-input-icon" aria-hidden="true">
                <Icon.User />
              </span>
              <input
                id="login-identifier"
                name="identifier"
                type="text"
                autoComplete="username"
                placeholder="jane_doe or jane@example.com"
                value={fields.identifier}
                onChange={handleChange}
                className={`login-field-input${errors.identifier ? ' input-error' : ''}`}
                aria-invalid={!!errors.identifier}
                disabled={loading}
              />
            </div>
            <FieldError msg={errors.identifier} />
          </div>

          {/* Password */}
          <div className="login-field-group">
            <label className="login-field-label" htmlFor="login-password">
              Password
            </label>
            <div className="login-input-wrapper">
              <span className="login-input-icon" aria-hidden="true">
                <Icon.Lock />
              </span>
              <input
                id="login-password"
                name="password"
                type={showPwd ? 'text' : 'password'}
                autoComplete="current-password"
                placeholder="Your password"
                value={fields.password}
                onChange={handleChange}
                className={`login-field-input has-suffix${errors.password ? ' input-error' : ''}`}
                aria-invalid={!!errors.password}
                disabled={loading}
              />
              <div className="login-input-suffix">
                <button
                  type="button"
                  className="login-toggle-btn"
                  onClick={() => setShowPwd((v) => !v)}
                  aria-label={showPwd ? 'Hide password' : 'Show password'}
                >
                  {showPwd ? <Icon.EyeOff /> : <Icon.Eye />}
                </button>
              </div>
            </div>
            <FieldError msg={errors.password} />
          </div>

          {/* Remember Me + Forgot Password */}
          <div className="login-meta-row">
            <label className="login-remember" htmlFor="login-remember">
              <span
                className={`login-custom-checkbox${fields.remember ? ' checked' : ''}`}
                tabIndex={0}
                onKeyDown={(e) =>
                  e.key === ' ' &&
                  handleChange({ target: { name: 'remember', type: 'checkbox', checked: !fields.remember } })
                }
              >
                <input
                  id="login-remember"
                  name="remember"
                  type="checkbox"
                  checked={fields.remember}
                  onChange={handleChange}
                  disabled={loading}
                />
              </span>
              <span className="login-remember-text">Remember me</span>
            </label>
            <Link
              to="/forgot-password"
              className="login-forgot-link"
              tabIndex={0}
            >
              Forgot password?
            </Link>
          </div>

          {/* Login Button */}
          <button
            id="login-submit-btn"
            type="submit"
            className="login-btn"
            disabled={loading}
            aria-busy={loading}
          >
            {loading ? (
              <span className="login-btn-spinner">
                <span className="login-spinner-ring" aria-hidden="true" />
                Signing in…
              </span>
            ) : (
              'Sign In'
            )}
          </button>

          {/* Divider + Register link */}
          <div className="login-divider">
            <div className="login-divider-line" />
            <span className="login-divider-text">Don't have an account?</span>
            <div className="login-divider-line" />
          </div>

          <p className="login-register-row">
            <Link to="/register">Create a free account →</Link>
          </p>

        </form>
      </div>
    </div>
  );
}

export default Login;
