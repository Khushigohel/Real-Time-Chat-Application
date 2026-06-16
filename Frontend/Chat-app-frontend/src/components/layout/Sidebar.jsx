import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import RoomCard from '../room/RoomCard';
import CreateRoomModal from '../room/CreateRoomModal';
import { getRooms } from '../../services/roomService';
import '../../css/Sidebar.css';

/* ── Icons ── */
const SearchIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
  </svg>
);
const PlusIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
    <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
  </svg>
);
const ChatIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
  </svg>
);
const CloseIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
    <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
  </svg>
);
const HashIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
    <line x1="4" y1="9" x2="20" y2="9" /><line x1="4" y1="15" x2="20" y2="15" />
    <line x1="10" y1="3" x2="8" y2="21" /><line x1="16" y1="3" x2="14" y2="21" />
  </svg>
);
const DMIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" />
  </svg>
);
const RefreshIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
    <polyline points="23 4 23 10 17 10" /><polyline points="1 20 1 14 7 14" />
    <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
  </svg>
);

function Sidebar({ onClose }) {
  const navigate  = useNavigate();
  const location  = useLocation();
  const user      = useSelector((s) => s.auth?.user);

  const [rooms,     setRooms]     = useState([]);
  const [search,    setSearch]    = useState('');
  const [showModal, setShowModal] = useState(false);
  const [loading,   setLoading]   = useState(true);
  const [error,     setError]     = useState(false);

  /* ── Fetch rooms ── */
  const fetchRooms = useCallback(() => {
    setLoading(true);
    setError(false);
    getRooms()
      .then(({ data }) => {
        const list = Array.isArray(data) ? data : (data.results || []);
        setRooms(list);
      })
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => { fetchRooms(); }, [fetchRooms]);

  const handleCreated = (newRoom) => {
    setRooms((prev) => [newRoom, ...prev]);
  };

  /* ── Filter + split by room_type (backend field) ── */
  // Direct rooms have name: null, so fall back to display_name for searching
  const filtered = rooms.filter((r) => {
    const haystack = (r.name || r.display_name || '').toLowerCase();
    return haystack.includes(search.toLowerCase());
  });

  // Backend returns room_type: 'group' | 'direct'  (not r.type)
  const groups  = filtered.filter((r) => (r.room_type || r.type) === 'group');
  const directs = filtered.filter((r) => (r.room_type || r.type) === 'direct');

  /* ── UUID helper ── */
  const getRoomId = (r) => r.room_id || r.id;
  const activeRoomId = location.pathname.split('/chat/')[1];

  /* ── User info ── */
  const username = user?.username || user?.full_name || 'You';
  const initials = username.slice(0, 2).toUpperCase();
  const totalUnread = rooms.reduce((sum, r) => sum + (r.unread_count || 0), 0);

  return (
    <>
      <aside className="sidebar" aria-label="Conversations">

        {/* ── Logo ── */}
        <div className="sidebar-logo">
          <div className="sidebar-logo-icon" aria-hidden="true"><ChatIcon /></div>
          <span className="sidebar-logo-text">ChatApp</span>
          {onClose && (
            <button className="sidebar-close-btn" onClick={onClose} aria-label="Close sidebar">
              <CloseIcon />
            </button>
          )}
        </div>

        {/* ── User Stats Strip ── */}
        <div className="sidebar-user-strip">
          <div className="sidebar-user-avatar">{initials}</div>
          <div className="sidebar-user-info">
            <p className="sidebar-user-name">{username}</p>
            <p className="sidebar-user-meta">
              <span className="sidebar-stat">
                <HashIcon /> {groups.length} channels
              </span>
              <span className="sidebar-stat-dot">·</span>
              <span className="sidebar-stat">
                <DMIcon /> {directs.length} DMs
              </span>
              {totalUnread > 0 && (
                <>
                  <span className="sidebar-stat-dot">·</span>
                  <span className="sidebar-stat sidebar-stat--unread">
                    {totalUnread} unread
                  </span>
                </>
              )}
            </p>
          </div>
        </div>

        {/* ── Search + New button ── */}
        <div className="sidebar-actions">
          <div className="sidebar-search-wrap">
            <span className="sidebar-search-icon" aria-hidden="true"><SearchIcon /></span>
            <input
              type="search"
              className="sidebar-search"
              placeholder="Search conversations…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Search conversations"
            />
            {search && (
              <button
                className="sidebar-search-clear"
                onClick={() => setSearch('')}
                aria-label="Clear search"
              >
                <CloseIcon />
              </button>
            )}
          </div>
          <button
            className="sidebar-new-btn"
            onClick={() => setShowModal(true)}
            aria-label="New conversation"
            title="New conversation"
          >
            <PlusIcon />
          </button>
        </div>

        {/* ── Room List ── */}
        <div className="sidebar-rooms">

          {/* Loading skeleton */}
          {loading && (
            <div className="sidebar-skeletons">
              {[1,2,3,4].map((i) => (
                <div key={i} className="sidebar-skeleton-item">
                  <div className="sk-avatar" />
                  <div className="sk-lines">
                    <div className="sk-line sk-line--name" />
                    <div className="sk-line sk-line--preview" />
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Error */}
          {!loading && error && (
            <div className="sidebar-error">
              <p>Failed to load rooms.</p>
              <button className="sidebar-retry-btn" onClick={fetchRooms}>
                <RefreshIcon /> Retry
              </button>
            </div>
          )}

          {/* Room sections */}
          {!loading && !error && (
            <>
              {/* ── Channels (Group Rooms) ── */}
              {groups.length > 0 && (
                <div className="sidebar-section">
                  <div className="sidebar-section-header">
                    <span className="sidebar-section-label">
                      <HashIcon /> Channels
                    </span>
                    <span className="sidebar-section-count">{groups.length}</span>
                  </div>
                  {groups.map((r) => (
                    <RoomCard
                      key={getRoomId(r)}
                      room={r}
                      selected={String(getRoomId(r)) === activeRoomId}
                      onClick={() => { navigate(`/chat/${getRoomId(r)}`); onClose?.(); }}
                    />
                  ))}
                </div>
              )}

              {/* ── Direct Messages ── */}
              {directs.length > 0 && (
                <div className="sidebar-section">
                  <div className="sidebar-section-header">
                    <span className="sidebar-section-label">
                      <DMIcon /> Direct Messages
                    </span>
                    <span className="sidebar-section-count">{directs.length}</span>
                  </div>
                  {directs.map((r) => (
                    <RoomCard
                      key={getRoomId(r)}
                      room={r}
                      selected={String(getRoomId(r)) === activeRoomId}
                      onClick={() => { navigate(`/chat/${getRoomId(r)}`); onClose?.(); }}
                    />
                  ))}
                </div>
              )}

              {/* Empty state */}
              {filtered.length === 0 && rooms.length === 0 && (
                <div className="sidebar-empty-state">
                  <div className="sidebar-empty-icon" aria-hidden="true">
                    <ChatIcon />
                  </div>
                  <p className="sidebar-empty-title">No conversations yet</p>
                  <p className="sidebar-empty-sub">
                    Click <strong>+</strong> to create your first room
                  </p>
                </div>
              )}

              {/* No search results */}
              {filtered.length === 0 && rooms.length > 0 && (
                <p className="sidebar-empty">
                  No results for "<strong>{search}</strong>"
                </p>
              )}
            </>
          )}
        </div>
      </aside>

      <CreateRoomModal
        open={showModal}
        onClose={() => setShowModal(false)}
        onCreated={handleCreated}
      />
    </>
  );
}

export default Sidebar;
