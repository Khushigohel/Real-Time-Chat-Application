import React, { useState, useEffect, useRef, useCallback } from 'react';
import { createRoom } from '../../services/roomService';
import { searchUsers } from '../../services/authService';
import '../../css/CreateRoomModal.css';

/* ── Icons ── */
const CloseIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
    <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
  </svg>
);
const SearchIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
  </svg>
);
const UsersIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" />
    <path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" />
  </svg>
);
const MessageIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
  </svg>
);
const CheckIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
    <polyline points="20 6 9 17 4 12" />
  </svg>
);
const SpinnerIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
    <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
  </svg>
);

/* ── Toast component ── */
function Toast({ message, type, visible }) {
  return (
    <div className={`crm-toast crm-toast--${type}${visible ? ' crm-toast--visible' : ''}`}>
      {type === 'success' && <CheckIcon />}
      <span>{message}</span>
    </div>
  );
}

/* ── User Avatar ── */
function UserAvatar({ user, size = 'md' }) {
  const initials = (user.full_name || user.username || user.email || '?')
    .slice(0, 2).toUpperCase();
  return (
    <div className={`crm-user-avatar crm-user-avatar--${size}`}>
      {user.avatar
        ? <img src={user.avatar} alt={user.username} />
        : <span>{initials}</span>
      }
    </div>
  );
}

/* ── Camera icon for avatar upload ── */
const CameraIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
    <circle cx="12" cy="13" r="4" />
  </svg>
);

/* ── Main Modal ── */
function CreateRoomModal({ open, onClose, onCreated }) {
  const [tab, setTab] = useState('group'); // 'group' | 'direct'

  /* Group form state */
  const [groupName, setGroupName]       = useState('');
  const [groupDesc, setGroupDesc]       = useState('');
  const [groupAvatar, setGroupAvatar]   = useState(null);      // File object
  const [avatarPreview, setAvatarPreview] = useState(null);    // Object URL for preview
  const [memberSearch, setMemberSearch] = useState('');
  const [selectedMembers, setSelectedMembers] = useState([]);
  const [memberResults, setMemberResults]     = useState([]);
  const [memberDropOpen, setMemberDropOpen]   = useState(false);
  const [memberSearching, setMemberSearching] = useState(false);

  /* Direct form state */
  const [userSearch, setUserSearch]         = useState('');
  const [selectedUser, setSelectedUser]     = useState(null);
  const [userResults, setUserResults]       = useState([]);
  const [userDropOpen, setUserDropOpen]     = useState(false);
  const [userSearching, setUserSearching]   = useState(false);
  const [directAvatar, setDirectAvatar]     = useState(null);   // File
  const [directAvatarPreview, setDirectAvatarPreview] = useState(null);

  /* Submission state */
  const [loading, setLoading]   = useState(false);
  const [errors, setErrors]     = useState({});
  const [toast, setToast]       = useState({ visible: false, message: '', type: 'success' });

  /* Refs */
  const memberInputRef      = useRef(null);
  const userInputRef        = useRef(null);
  const memberTimerRef      = useRef(null);
  const userTimerRef        = useRef(null);
  const avatarInputRef      = useRef(null);
  const directAvatarInputRef = useRef(null);

  /* Reset on open/close */
  useEffect(() => {
    if (!open) return;
    setTab('group');
    setGroupName(''); setGroupDesc('');
    setGroupAvatar(null);
    if (avatarPreview) { URL.revokeObjectURL(avatarPreview); }
    setAvatarPreview(null);
    setMemberSearch(''); setSelectedMembers([]); setMemberResults([]); setMemberDropOpen(false);
    setUserSearch(''); setSelectedUser(null); setUserResults([]); setUserDropOpen(false);
    setDirectAvatar(null);
    if (directAvatarPreview) { URL.revokeObjectURL(directAvatarPreview); }
    setDirectAvatarPreview(null);
    setErrors({}); setLoading(false);
  }, [open]);

  /* Handle avatar file selection */
  const handleAvatarChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (avatarPreview) URL.revokeObjectURL(avatarPreview);
    setGroupAvatar(file);
    setAvatarPreview(URL.createObjectURL(file));
  };

  const handleRemoveAvatar = (e) => {
    e.stopPropagation();
    if (avatarPreview) URL.revokeObjectURL(avatarPreview);
    setGroupAvatar(null);
    setAvatarPreview(null);
    if (avatarInputRef.current) avatarInputRef.current.value = '';
  };

  /* Handle direct avatar file selection */
  const handleDirectAvatarChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (directAvatarPreview) URL.revokeObjectURL(directAvatarPreview);
    setDirectAvatar(file);
    setDirectAvatarPreview(URL.createObjectURL(file));
  };

  const handleRemoveDirectAvatar = (e) => {
    e.stopPropagation();
    if (directAvatarPreview) URL.revokeObjectURL(directAvatarPreview);
    setDirectAvatar(null);
    setDirectAvatarPreview(null);
    if (directAvatarInputRef.current) directAvatarInputRef.current.value = '';
  };

  /* Close on Escape */
  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape') onClose?.(); };
    if (open) document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [open, onClose]);

  /* Prevent body scroll */
  useEffect(() => {
    if (open) document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = ''; };
  }, [open]);

  /* ── User search (debounced) ── */
  const doMemberSearch = useCallback((q) => {
    clearTimeout(memberTimerRef.current);
    if (!q.trim()) { setMemberResults([]); setMemberDropOpen(false); return; }
    setMemberSearching(true);
    memberTimerRef.current = setTimeout(() => {
      searchUsers(q)
        .then(({ data }) => {
          const list = Array.isArray(data) ? data : (data.results || []);
          // Exclude already selected
          const filtered = list.filter(
            (u) => !selectedMembers.find((s) => s.id === u.id)
          );
          setMemberResults(filtered);
          setMemberDropOpen(filtered.length > 0);
        })
        .catch(() => setMemberResults([]))
        .finally(() => setMemberSearching(false));
    }, 350);
  }, [selectedMembers]);

  const doUserSearch = useCallback((q) => {
    clearTimeout(userTimerRef.current);
    if (!q.trim()) { setUserResults([]); setUserDropOpen(false); return; }
    setUserSearching(true);
    userTimerRef.current = setTimeout(() => {
      searchUsers(q)
        .then(({ data }) => {
          const list = Array.isArray(data) ? data : (data.results || []);
          setUserResults(list);
          setUserDropOpen(list.length > 0);
        })
        .catch(() => setUserResults([]))
        .finally(() => setUserSearching(false));
    }, 350);
  }, []);

  /* ── Handlers ── */
  const handleMemberSearchChange = (e) => {
    const v = e.target.value;
    setMemberSearch(v);
    doMemberSearch(v);
    setErrors((p) => ({ ...p, members: '' }));
  };

  const handleAddMember = (user) => {
    setSelectedMembers((p) => [...p, user]);
    setMemberSearch('');
    setMemberResults([]);
    setMemberDropOpen(false);
    memberInputRef.current?.focus();
  };

  const handleRemoveMember = (userId) => {
    setSelectedMembers((p) => p.filter((u) => u.id !== userId));
  };

  const handleUserSearchChange = (e) => {
    const v = e.target.value;
    setUserSearch(v);
    setSelectedUser(null);
    doUserSearch(v);
    setErrors((p) => ({ ...p, user: '' }));
  };

  const handleSelectUser = (user) => {
    setSelectedUser(user);
    setUserSearch('');
    setUserResults([]);
    setUserDropOpen(false);
  };

  const showToast = (message, type = 'success') => {
    setToast({ visible: true, message, type });
    setTimeout(() => setToast((p) => ({ ...p, visible: false })), 3000);
  };

  /* ── Validation ── */
  const validateGroup = () => {
    const errs = {};
    if (!groupName.trim()) errs.groupName = 'Group name is required.';
    if (selectedMembers.length === 0) errs.members = 'Add at least one member.';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const validateDirect = () => {
    const errs = {};
    if (!selectedUser) errs.user = 'Please select a user.';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  /* ── Submit ── */
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (tab === 'group' && !validateGroup()) return;
    if (tab === 'direct' && !validateDirect()) return;

    setLoading(true);
    try {
      const payload = tab === 'group'
        ? {
            name:        groupName.trim(),
            room_type:   'group',
            description: groupDesc.trim(),
            members:     selectedMembers.map((u) => u.id),
            ...(groupAvatar ? { avatar: groupAvatar } : {}),
          }
        : {
            name:      selectedUser.full_name || selectedUser.username || selectedUser.email,
            room_type: 'direct',
            members:   [selectedUser.id],
            ...(directAvatar ? { avatar: directAvatar } : {}),
          };

      const { data } = await createRoom(payload);
      showToast(
        tab === 'group'
          ? `Group "${payload.name}" created!`
          : `Conversation with ${payload.name} started!`,
        'success'
      );
      onCreated?.(data);
      setTimeout(() => onClose?.(), 1200);
    } catch (err) {
      const d = err?.response?.data;
      showToast(
        d?.detail || d?.name?.[0] || d?.non_field_errors?.[0] || 'Something went wrong.',
        'error'
      );
    } finally {
      setLoading(false);
    }
  };

  if (!open) return null;

  /* ── Render ── */
  return (
    <div
      className="crm-backdrop"
      onClick={(e) => e.target === e.currentTarget && onClose?.()}
      role="dialog"
      aria-modal="true"
      aria-label="New Conversation"
    >
      <div className="crm-card">

        {/* Toast */}
        <Toast visible={toast.visible} message={toast.message} type={toast.type} />

        {/* ── Header ── */}
        <div className="crm-header">
          <div className="crm-header-left">
            <div className="crm-header-icon">
              {tab === 'group' ? <UsersIcon /> : <MessageIcon />}
            </div>
            <div>
              <h2 className="crm-title">New Conversation</h2>
              <p className="crm-subtitle">
                {tab === 'group' ? 'Create a group channel' : 'Start a direct message'}
              </p>
            </div>
          </div>
          <button className="crm-close-btn" onClick={onClose} aria-label="Close">
            <CloseIcon />
          </button>
        </div>

        {/* ── Tab Toggle ── */}
        <div className="crm-tabs">
          <div className="crm-tabs-track">
            <div
              className="crm-tabs-slider"
              style={{ transform: tab === 'group' ? 'translateX(0)' : 'translateX(100%)' }}
            />
            <button
              className={`crm-tab${tab === 'group' ? ' crm-tab--active' : ''}`}
              onClick={() => { setTab('group'); setErrors({}); }}
              type="button"
            >
              <UsersIcon />
              Group Chat
            </button>
            <button
              className={`crm-tab${tab === 'direct' ? ' crm-tab--active' : ''}`}
              onClick={() => { setTab('direct'); setErrors({}); }}
              type="button"
            >
              <MessageIcon />
              Direct Message
            </button>
          </div>
        </div>

        {/* ── Form ── */}
        <form className="crm-body" onSubmit={handleSubmit} noValidate>

          {/* ════ GROUP CHAT FORM ════ */}
          {tab === 'group' && (
            <div className="crm-form crm-form--group">

              {/* ── Avatar Upload ── */}
              <div className="crm-field crm-field--avatar">
                <label className="crm-label">Group Avatar <span className="crm-optional">(optional)</span></label>
                <div className="crm-avatar-upload">
                  {/* Hidden file input */}
                  <input
                    ref={avatarInputRef}
                    type="file"
                    id="crm-avatar-input"
                    accept="image/*"
                    style={{ display: 'none' }}
                    onChange={handleAvatarChange}
                    disabled={loading}
                  />
                  {/* Clickable avatar circle */}
                  <button
                    type="button"
                    className="crm-avatar-circle"
                    onClick={() => avatarInputRef.current?.click()}
                    disabled={loading}
                    aria-label="Upload group avatar"
                  >
                    {avatarPreview ? (
                      <img src={avatarPreview} alt="avatar preview" className="crm-avatar-preview" />
                    ) : (
                      <span className="crm-avatar-placeholder"><CameraIcon /></span>
                    )}
                    <span className="crm-avatar-overlay"><CameraIcon /></span>
                  </button>
                  <div className="crm-avatar-meta">
                    <p className="crm-avatar-hint">Click to upload a photo</p>
                    <p className="crm-avatar-hint crm-avatar-hint--sub">JPG, PNG, GIF · max 5 MB</p>
                    {groupAvatar && (
                      <button
                        type="button"
                        className="crm-avatar-remove"
                        onClick={handleRemoveAvatar}
                        disabled={loading}
                      >
                        Remove photo
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Group Name */}
              <div className="crm-field">
                <label className="crm-label" htmlFor="crm-group-name">
                  Group Name <span className="crm-required">*</span>
                </label>
                <input
                  id="crm-group-name"
                  className={`crm-input${errors.groupName ? ' crm-input--error' : ''}`}
                  type="text"
                  placeholder="Enter group name"
                  value={groupName}
                  onChange={(e) => { setGroupName(e.target.value); setErrors((p) => ({ ...p, groupName: '' })); }}
                  disabled={loading}
                  maxLength={100}
                  autoFocus
                />
                {errors.groupName && <p className="crm-error-msg">{errors.groupName}</p>}
              </div>

              {/* Description */}
              <div className="crm-field">
                <label className="crm-label" htmlFor="crm-group-desc">
                  Description <span className="crm-optional">(optional)</span>
                </label>
                <textarea
                  id="crm-group-desc"
                  className="crm-input crm-textarea"
                  placeholder="Describe the purpose of this group"
                  value={groupDesc}
                  onChange={(e) => setGroupDesc(e.target.value)}
                  disabled={loading}
                  rows={3}
                  maxLength={300}
                />
              </div>

              {/* Add Members */}
              <div className="crm-field">
                <label className="crm-label">
                  Add Members <span className="crm-required">*</span>
                </label>

                {/* Selected chips */}
                {selectedMembers.length > 0 && (
                  <div className="crm-chips">
                    {selectedMembers.map((u) => (
                      <div key={u.id} className="crm-chip">
                        <UserAvatar user={u} size="xs" />
                        <span className="crm-chip-name">
                          {u.full_name || u.username || u.email}
                        </span>
                        <button
                          type="button"
                          className="crm-chip-remove"
                          onClick={() => handleRemoveMember(u.id)}
                          aria-label={`Remove ${u.username}`}
                          disabled={loading}
                        >
                          <CloseIcon />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {/* Search input */}
                <div className={`crm-search-wrap${errors.members ? ' crm-search-wrap--error' : ''}`}>
                  <span className="crm-search-icon"><SearchIcon /></span>
                  <input
                    ref={memberInputRef}
                    type="text"
                    className="crm-search-input"
                    placeholder="Search users by name or email…"
                    value={memberSearch}
                    onChange={handleMemberSearchChange}
                    onFocus={() => memberSearch && setMemberDropOpen(memberResults.length > 0)}
                    disabled={loading}
                    autoComplete="off"
                  />
                  {memberSearching && <span className="crm-search-spinner"><SpinnerIcon /></span>}
                </div>
                {errors.members && <p className="crm-error-msg">{errors.members}</p>}

                {/* Dropdown */}
                {memberDropOpen && (
                  <div className="crm-dropdown">
                    {memberResults.map((u) => (
                      <button
                        key={u.id}
                        type="button"
                        className="crm-dropdown-item"
                        onMouseDown={() => handleAddMember(u)}
                      >
                        <UserAvatar user={u} size="sm" />
                        <div className="crm-dropdown-info">
                          <span className="crm-dropdown-name">
                            {u.full_name || u.username}
                          </span>
                          <span className="crm-dropdown-email">{u.email}</span>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Submit */}
              <button
                type="submit"
                className="crm-submit-btn"
                disabled={loading || !groupName.trim() || selectedMembers.length === 0}
              >
                {loading
                  ? <><span className="crm-btn-spinner" /> Creating…</>
                  : <><UsersIcon /> Create Group</>
                }
              </button>
            </div>
          )}

          {/* ════ DIRECT MESSAGE FORM ════ */}
          {tab === 'direct' && (
            <div className="crm-form crm-form--direct">

              {/* ── Avatar Upload ── */}
              <div className="crm-field crm-field--avatar">
                <label className="crm-label">Chat Avatar <span className="crm-optional">(optional)</span></label>
                <div className="crm-avatar-upload">
                  <input
                    ref={directAvatarInputRef}
                    type="file"
                    id="crm-direct-avatar-input"
                    accept="image/*"
                    style={{ display: 'none' }}
                    onChange={handleDirectAvatarChange}
                    disabled={loading}
                  />
                  <button
                    type="button"
                    className="crm-avatar-circle"
                    onClick={() => directAvatarInputRef.current?.click()}
                    disabled={loading}
                    aria-label="Upload chat avatar"
                  >
                    {directAvatarPreview ? (
                      <img src={directAvatarPreview} alt="avatar preview" className="crm-avatar-preview" />
                    ) : (
                      <span className="crm-avatar-placeholder"><CameraIcon /></span>
                    )}
                    <span className="crm-avatar-overlay"><CameraIcon /></span>
                  </button>
                  <div className="crm-avatar-meta">
                    <p className="crm-avatar-hint">Click to upload a photo</p>
                    <p className="crm-avatar-hint crm-avatar-hint--sub">JPG, PNG, GIF · max 5 MB</p>
                    {directAvatar && (
                      <button
                        type="button"
                        className="crm-avatar-remove"
                        onClick={handleRemoveDirectAvatar}
                        disabled={loading}
                      >
                        Remove photo
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <div className="crm-field">
                <label className="crm-label">
                  Select User <span className="crm-required">*</span>
                </label>

                {/* Selected user card */}
                {selectedUser ? (
                  <div className="crm-selected-user">
                    <UserAvatar user={selectedUser} size="lg" />
                    <div className="crm-selected-user-info">
                      <p className="crm-selected-user-name">
                        {selectedUser.full_name || selectedUser.username}
                      </p>
                      <p className="crm-selected-user-email">{selectedUser.email}</p>
                      {selectedUser.username && (
                        <p className="crm-selected-user-handle">@{selectedUser.username}</p>
                      )}
                    </div>
                    <button
                      type="button"
                      className="crm-selected-user-clear"
                      onClick={() => { setSelectedUser(null); setUserSearch(''); userInputRef.current?.focus(); }}
                      aria-label="Clear selection"
                    >
                      <CloseIcon />
                    </button>
                  </div>
                ) : (
                  <>
                    <div className={`crm-search-wrap${errors.user ? ' crm-search-wrap--error' : ''}`}>
                      <span className="crm-search-icon"><SearchIcon /></span>
                      <input
                        ref={userInputRef}
                        type="text"
                        className="crm-search-input"
                        placeholder="Search user by name or email…"
                        value={userSearch}
                        onChange={handleUserSearchChange}
                        onFocus={() => userSearch && setUserDropOpen(userResults.length > 0)}
                        disabled={loading}
                        autoComplete="off"
                        autoFocus
                      />
                      {userSearching && <span className="crm-search-spinner"><SpinnerIcon /></span>}
                    </div>
                    {errors.user && <p className="crm-error-msg">{errors.user}</p>}

                    {/* Dropdown */}
                    {userDropOpen && (
                      <div className="crm-dropdown">
                        {userResults.map((u) => (
                          <button
                            key={u.id}
                            type="button"
                            className="crm-dropdown-item"
                            onMouseDown={() => handleSelectUser(u)}
                          >
                            <UserAvatar user={u} size="sm" />
                            <div className="crm-dropdown-info">
                              <span className="crm-dropdown-name">
                                {u.full_name || u.username}
                              </span>
                              <span className="crm-dropdown-email">{u.email}</span>
                            </div>
                          </button>
                        ))}
                      </div>
                    )}
                  </>
                )}
              </div>

              {/* Submit */}
              <button
                type="submit"
                className="crm-submit-btn"
                disabled={loading || !selectedUser}
              >
                {loading
                  ? <><span className="crm-btn-spinner" /> Starting…</>
                  : <><MessageIcon /> Start Conversation</>
                }
              </button>
            </div>
          )}
        </form>
      </div>
    </div>
  );
}

export default CreateRoomModal;
