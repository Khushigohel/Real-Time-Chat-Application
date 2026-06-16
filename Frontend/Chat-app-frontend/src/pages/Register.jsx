import React, { useState, useCallback, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { registerThunk, clearAuthError } from '../features/auth/authSlice';
import '../css/Register.css';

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
  AtSign: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="4" />
      <path d="M16 8v5a3 3 0 0 0 6 0v-1a10 10 0 1 0-3.92 7.94" />
    </svg>
  ),
  Mail: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="4" width="20" height="16" rx="2" />
      <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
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
  Camera: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
      <circle cx="12" cy="13" r="4" />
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
   Password strength calculator
───────────────────────────────────────── */
// function calcStrength(pwd) {
//   if (!pwd) return { score: 0, label: '', cls: '' };
//   let score = 0;
//   if (pwd.length >= 8) score++;
//   if (/[A-Z]/.test(pwd)) score++;
//   if (/[0-9]/.test(pwd)) score++;
//   if (/[^A-Za-z0-9]/.test(pwd)) score++;
//   const map = [
//     { label: 'Weak', cls: 'weak' },
//     { label: 'Weak', cls: 'weak' },
//     { label: 'Fair', cls: 'fair' },
//     { label: 'Good', cls: 'good' },
//     { label: 'Strong', cls: 'strong' },
//   ];
//   return { score, ...map[score] };
// }

/* ─────────────────────────────────────────
   Validators
───────────────────────────────────────── */
function validate(fields) {
  const errs = {};
  if (!fields.fullName.trim())
    errs.fullName = 'Full name is required.';
  else if (fields.fullName.trim().length < 2)
    errs.fullName = 'Must be at least 2 characters.';

  if (!fields.username.trim())
    errs.username = 'Username is required.';
  else if (!/^[a-zA-Z0-9_]{3,20}$/.test(fields.username))
    errs.username = 'Letters, numbers & underscore (3–20 chars).';

  if (!fields.email.trim())
    errs.email = 'Email is required.';
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.email))
    errs.email = 'Enter a valid email address.';

  if (!fields.password)
    errs.password = 'Password is required.';
  else if (fields.password.length < 8)
    errs.password = 'Password must be at least 8 characters.';

  if (!fields.confirmPassword)
    errs.confirmPassword = 'Please confirm your password.';
  else if (fields.password !== fields.confirmPassword)
    errs.confirmPassword = 'Passwords do not match.';

  if (!fields.terms)
    errs.terms = 'You must accept the Terms & Conditions.';

  return errs;
}

/* ─────────────────────────────────────────
   Sub-components
───────────────────────────────────────── */
function FieldError({ msg }) {
  if (!msg) return null;
  return (
    <span className="field-error" role="alert">
      <Icon.AlertCircle /> {msg}
    </span>
  );
}

function PasswordStrength({ password }) {
  // const { score, label, cls } = calcStrength(password);
  if (!password) return null;
  const segmentCls = (idx) => {
    if (idx >= score) return 'strength-segment';
    return `strength-segment active-${cls}`;
  };
  return (
    <div className="strength-bar-wrapper">
      <div className="strength-bars" aria-label={`Password strength: ${label}`}>
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className={segmentCls(i)} />
        ))}
      </div>
      {label && <span className={`strength-label ${cls}`}>{label}</span>}
    </div>
  );
}

/* ─────────────────────────────────────────
   Main Register Component
───────────────────────────────────────── */
function Register() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error: reduxError, registered } = useSelector((s) => s.auth);

  const [fields, setFields] = useState({
    fullName: '',
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    terms: false,
  });
  const [errors, setErrors] = useState({});
  const [showPwd, setShowPwd] = useState(false);
  const [showCPwd, setShowCPwd] = useState(false);
  const [avatar, setAvatar] = useState(null);   // data-URL for preview
  const [avatarFile, setAvatarFile] = useState(null);   // raw File for upload
  const [globalErr, setGlobalErr] = useState('');
  const fileInputRef = useRef(null);

  /* ── Redirect on successful registration ── */
  useEffect(() => {
    if (registered) navigate('/login', { replace: true });
  }, [registered, navigate]);

  /* ── Sync Redux errors → local state ── */
  useEffect(() => {
    if (!reduxError) return;
    // DRF returns field-level errors as { username: [...], email: [...], ... }
    // or a generic { detail: '...' } message
    const fieldMap = {
      username: 'username',
      email: 'email',
      password: 'password',
      full_name: 'fullName',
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
      setGlobalErr(reduxError?.detail || 'Registration failed. Please try again.');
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

  /* avatar upload — keep both preview URL and raw file */
  const handleAvatarChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setGlobalErr('Image must be under 5 MB.');
      return;
    }
    setAvatarFile(file);
    const reader = new FileReader();
    reader.onload = (ev) => setAvatar(ev.target.result);
    reader.readAsDataURL(file);
  };

  /* submit → dispatch registerThunk */
  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate(fields);
    if (Object.keys(errs).length) {
      setErrors(errs);
      return;
    }
    setGlobalErr('');
    // Map camelCase form fields → Django snake_case field names
    const payload = {
      full_name: fields.fullName.trim(),
      username: fields.username.trim(),
      email: fields.email.trim(),
      password: fields.password,
    };
    dispatch(registerThunk({ formData: payload, avatarFile }));
  };

  return (
    <div className="register-page">
      <div className="register-card" role="main">

        {/* ── Icon / Illustration Area ── */}
        <div className="register-icon-area">
          <div className="register-icon-ring">
            <div className="register-icon-dots" aria-hidden="true" />
            <Icon.Chat />
          </div>
          <h1 className="register-title">Create your account</h1>
          <p className="register-subtitle">Join the conversation. It's free forever.</p>
        </div>

        {/* ── Global Error ── */}
        {globalErr && (
          <div className="form-error-banner" role="alert">
            <Icon.AlertCircle /> {globalErr}
          </div>
        )}

        {/* ── Form ── */}
        <form className="register-form" onSubmit={handleSubmit} noValidate>

          {/* Row 1: Full Name + Username */}
          <div className="form-row">
            {/* Full Name */}
            <div className="field-group">
              <label className="field-label" htmlFor="reg-fullName">Full Name</label>
              <div className="input-wrapper">
                <span className="input-icon" aria-hidden="true"><Icon.User /></span>
                <input
                  id="reg-fullName"
                  name="fullName"
                  type="text"
                  autoComplete="name"
                  placeholder="Jane Doe"
                  value={fields.fullName}
                  onChange={handleChange}
                  className={`field-input${errors.fullName ? ' input-error' : ''}`}
                  aria-invalid={!!errors.fullName}
                  aria-describedby="err-fullName"
                  disabled={loading}
                />
              </div>
              <FieldError msg={errors.fullName} />
            </div>

            {/* Username */}
            <div className="field-group">
              <label className="field-label" htmlFor="reg-username">Username</label>
              <div className="input-wrapper">
                <span className="input-icon" aria-hidden="true"><Icon.AtSign /></span>
                <input
                  id="reg-username"
                  name="username"
                  type="text"
                  autoComplete="username"
                  placeholder="jane_doe"
                  value={fields.username}
                  onChange={handleChange}
                  className={`field-input${errors.username ? ' input-error' : ''}`}
                  aria-invalid={!!errors.username}
                  disabled={loading}
                />
              </div>
              <FieldError msg={errors.username} />
            </div>
          </div>

          {/* Email */}
          <div className="field-group">
            <label className="field-label" htmlFor="reg-email">Email</label>
            <div className="input-wrapper">
              <span className="input-icon" aria-hidden="true"><Icon.Mail /></span>
              <input
                id="reg-email"
                name="email"
                type="email"
                autoComplete="email"
                placeholder="jane@example.com"
                value={fields.email}
                onChange={handleChange}
                className={`field-input${errors.email ? ' input-error' : ''}`}
                aria-invalid={!!errors.email}
                disabled={loading}
              />
            </div>
            <FieldError msg={errors.email} />
          </div>

          {/* Password */}
          <div className="field-group">
            <label className="field-label" htmlFor="reg-password">Password</label>
            <div className="input-wrapper">
              <span className="input-icon" aria-hidden="true"><Icon.Lock /></span>
              <input
                id="reg-password"
                name="password"
                type={showPwd ? 'text' : 'password'}
                autoComplete="new-password"
                placeholder="Min. 8 characters"
                value={fields.password}
                onChange={handleChange}
                className={`field-input has-suffix${errors.password ? ' input-error' : ''}`}
                aria-invalid={!!errors.password}
                disabled={loading}
              />
              <div className="input-suffix">
                <button
                  type="button"
                  className="toggle-btn"
                  onClick={() => setShowPwd((v) => !v)}
                  aria-label={showPwd ? 'Hide password' : 'Show password'}
                >
                  {showPwd ? <Icon.EyeOff /> : <Icon.Eye />}
                </button>
              </div>
            </div>
            <PasswordStrength password={fields.password} />
            <FieldError msg={errors.password} />
          </div>

          {/* Confirm Password */}
          <div className="field-group">
            <label className="field-label" htmlFor="reg-confirmPassword">Confirm Password</label>
            <div className="input-wrapper">
              <span className="input-icon" aria-hidden="true"><Icon.Lock /></span>
              <input
                id="reg-confirmPassword"
                name="confirmPassword"
                type={showCPwd ? 'text' : 'password'}
                autoComplete="new-password"
                placeholder="Repeat your password"
                value={fields.confirmPassword}
                onChange={handleChange}
                className={`field-input has-suffix${errors.confirmPassword ? ' input-error' : ''}`}
                aria-invalid={!!errors.confirmPassword}
                disabled={loading}
              />
              <div className="input-suffix">
                <button
                  type="button"
                  className="toggle-btn"
                  onClick={() => setShowCPwd((v) => !v)}
                  aria-label={showCPwd ? 'Hide password' : 'Show password'}
                >
                  {showCPwd ? <Icon.EyeOff /> : <Icon.Eye />}
                </button>
              </div>
            </div>
            <FieldError msg={errors.confirmPassword} />
          </div>

          {/* Profile Image Upload */}
          <div className="field-group">
            <label className="field-label">Profile Image <span style={{ opacity: 0.5, fontWeight: 400 }}>(optional)</span></label>
            <label className="upload-area" htmlFor="reg-avatar" aria-label="Upload profile image">
              {avatar ? (
                <img className="upload-preview" src={avatar} alt="Profile preview" />
              ) : (
                <div className="upload-placeholder">
                  <Icon.Camera />
                </div>
              )}
              <div className="upload-text-block">
                <p>{avatar ? 'Tap to change photo' : 'Upload a profile photo'}</p>
                <span>PNG, JPG, WEBP · Max 5 MB</span>
              </div>
              <input
                id="reg-avatar"
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                className="upload-input-hidden"
                onChange={handleAvatarChange}
                disabled={loading}
                aria-label="Choose profile image"
              />
            </label>
          </div>

          {/* Terms & Conditions */}
          <div className="field-group">
            <div className="terms-row">
              <label
                className={`custom-checkbox${fields.terms ? ' checked' : ''}`}
                htmlFor="reg-terms"
                tabIndex={0}
                onKeyDown={(e) => e.key === ' ' && handleChange({ target: { name: 'terms', type: 'checkbox', checked: !fields.terms } })}
              >
                <input
                  id="reg-terms"
                  name="terms"
                  type="checkbox"
                  checked={fields.terms}
                  onChange={handleChange}
                  disabled={loading}
                />
              </label>
              <span className="terms-text">
                I agree to the{' '}
                <a href="#" onClick={(e) => e.preventDefault()}>Terms of Service</a>
                {' '}and{' '}
                <a href="#" onClick={(e) => e.preventDefault()}>Privacy Policy</a>
              </span>
            </div>
            <FieldError msg={errors.terms} />
          </div>

          {/* Submit Button */}
          <button
            id="reg-submit-btn"
            type="submit"
            className="register-btn"
            disabled={loading}
            aria-busy={loading}
          >
            {loading ? (
              <span className="btn-spinner">
                <span className="spinner-ring" aria-hidden="true" />
                Creating account…
              </span>
            ) : (
              'Create Account'
            )}
          </button>

          {/* Divider + Login link */}
          <div className="divider">
            <div className="divider-line" />
            <span className="divider-text">Already have an account?</span>
            <div className="divider-line" />
          </div>

          <p className="login-link-row">
            <Link to="/login">Sign in to your account →</Link>
          </p>

        </form>
      </div>
    </div>
  );
}

export default Register;
