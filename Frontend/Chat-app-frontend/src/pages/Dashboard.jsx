import React, { useState, useCallback, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { logout, fetchProfileThunk } from '../features/auth/authSlice';
import { getRooms } from '../services/roomService';
import '../css/Dashboard.css';

/* ────────────────────────────────────────────
   SVG Icons
──────────────────────────────────────────── */
const Ic = {
  Chat: () => (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
    </svg>
  ),
  Hash: ({ size = 16 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <line x1="4" y1="9" x2="20" y2="9" /><line x1="4" y1="15" x2="20" y2="15" />
      <line x1="10" y1="3" x2="8" y2="21" /><line x1="16" y1="3" x2="14" y2="21" />
    </svg>
  ),
  DM: ({ size = 16 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" />
    </svg>
  ),
  Users: ({ size = 16 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" />
      <path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  ),
  Msg: ({ size = 16 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
    </svg>
  ),
  Bell: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
      <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" /><path d="M13.73 21a2 2 0 0 1-3.46 0" />
    </svg>
  ),
  Logout: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><polyline points="16 17 21 12 16 7" />
      <line x1="21" y1="12" x2="9" y2="12" />
    </svg>
  ),
  Menu: () => (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <line x1="3" y1="6" x2="21" y2="6" /><line x1="3" y1="12" x2="21" y2="12" /><line x1="3" y1="18" x2="21" y2="18" />
    </svg>
  ),
  Close: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  ),
  Search: () => (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
    </svg>
  ),
  Arrow: () => (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
      <line x1="5" y1="12" x2="19" y2="12" /><polyline points="12 5 19 12 12 19" />
    </svg>
  ),
  Profile: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <circle cx="12" cy="8" r="4" /><path d="M6 20v-2a6 6 0 0 1 12 0v2" />
    </svg>
  ),
  Empty: () => (
    <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round">
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
      <line x1="9" y1="10" x2="15" y2="10" /><line x1="9" y1="13" x2="13" y2="13" />
    </svg>
  ),
};

/* ────────────────────────────────────────────
   Helpers
──────────────────────────────────────────── */
function timeAgo(dateStr) {
  if (!dateStr) return null;
  const diff = (Date.now() - new Date(dateStr)) / 1000;
  if (diff < 60)    return 'just now';
  if (diff < 3600)  return `${Math.floor(diff / 60)} min ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)} hr ago`;
  return new Date(dateStr).toLocaleDateString();
}

function roomDisplayName(room) {
  if ((room.room_type || room.type) === 'direct') {
    const raw = room.display_name || room.name || 'Direct Chat';
    return raw.includes('@') ? raw.split('@')[0] : raw;
  }
  return room.name || room.display_name || 'Group';
}

/* ────────────────────────────────────────────
   Dashboard
──────────────────────────────────────────── */
function Dashboard() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const user     = useSelector((s) => s.auth?.user);
  const username = user?.full_name || user?.username || 'User';
  const initials = username.slice(0, 2).toUpperCase();

  const [rooms,       setRooms]       = useState([]);
  const [loading,     setLoading]     = useState(true);
  const [search,      setSearch]      = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  /* fetch rooms */
  useEffect(() => {
    setLoading(true);
    getRooms()
      .then(({ data }) => setRooms(Array.isArray(data) ? data : (data.results || [])))
      .catch(() => setRooms([]))
      .finally(() => setLoading(false));
  }, []);

  /* fetch profile */
  useEffect(() => {
    if (!user) dispatch(fetchProfileThunk());
  }, [user, dispatch]);

  /* ── computed ── */
  // IMPORTANT: backend uses room_type, not type
  const groups  = rooms.filter(r => (r.room_type || r.type) === 'group');
  const directs = rooms.filter(r => (r.room_type || r.type) === 'direct');
  const unread  = rooms.reduce((s, r) => s + (r.unread_count || 0), 0);
  const active  = rooms.length;

  const STATS = [
    { label: 'Total Rooms',  value: rooms.length,   icon: <Ic.Hash size={22} />,  color: 'emerald' },
    { label: 'Direct Chats', value: directs.length,  icon: <Ic.DM size={22} />,    color: 'blue'    },
    { label: 'Group Chats',  value: groups.length,   icon: <Ic.Users size={22} />, color: 'purple'  },
    { label: 'Unread Msgs',  value: unread,           icon: <Ic.Msg size={22} />,   color: 'amber'   },
  ];

  /* sidebar search filter */
  const filtered = rooms.filter(r => {
    const hay = (r.name || r.display_name || '').toLowerCase();
    return hay.includes(search.toLowerCase());
  });
  const filteredGroups  = filtered.filter(r => (r.room_type || r.type) === 'group');
  const filteredDirects = filtered.filter(r => (r.room_type || r.type) === 'direct');

  /* recent = sorted by updated_at, max 6 */
  const recent = [...rooms]
    .sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at))
    .slice(0, 6);

  const getRoomId = r => r.room_id || r.id;
  const openRoom  = r => navigate(`/chat/${getRoomId(r)}`);

  const handleLogout = useCallback(() => {
    dispatch(logout());
    navigate('/login', { replace: true });
  }, [dispatch, navigate]);

  return (
    <div className={`db-shell${sidebarOpen ? ' db-shell--open' : ''}`}>

      {/* overlay */}
      {sidebarOpen && <div className="db-overlay" onClick={() => setSidebarOpen(false)} aria-hidden />}

      {/* ══════════ SIDEBAR ══════════ */}
      <aside className="db-sidebar">
        <div className="db-sidebar-head">
          <div className="db-sidebar-brand">
            <div className="db-brand-icon"><Ic.Chat /></div>
            <span className="db-brand-name">ChatApp</span>
          </div>
          <button className="db-sidebar-close-btn" onClick={() => setSidebarOpen(false)} aria-label="Close">
            <Ic.Close />
          </button>
        </div>

        <div className="db-sidebar-search-wrap">
          <Ic.Search />
          <input
            type="search"
            className="db-sidebar-search"
            placeholder="Search conversations…"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>

        <nav className="db-sidebar-nav">
          {loading ? (
            <>
              <div className="db-skel" /><div className="db-skel" /><div className="db-skel" />
            </>
          ) : (
            <>
              {filteredGroups.length > 0 && (
                <div className="db-nav-section">
                  <p className="db-nav-label"><Ic.Hash /> Channels</p>
                  {filteredGroups.map(r => (
                    <SidebarItem key={getRoomId(r)} room={r} onClick={() => openRoom(r)} />
                  ))}
                </div>
              )}
              {filteredDirects.length > 0 && (
                <div className="db-nav-section">
                  <p className="db-nav-label"><Ic.DM /> Direct Messages</p>
                  {filteredDirects.map(r => (
                    <SidebarItem key={getRoomId(r)} room={r} onClick={() => openRoom(r)} />
                  ))}
                </div>
              )}
              {filtered.length === 0 && (
                <p className="db-nav-empty">No conversations found.</p>
              )}
            </>
          )}
        </nav>
      </aside>

      {/* ══════════ MAIN ══════════ */}
      <div className="db-main">

        {/* top nav */}
        <header className="db-topnav">
          <div className="db-topnav-left">
            <button className="db-menu-btn" onClick={() => setSidebarOpen(true)} aria-label="Open menu">
              <Ic.Menu />
            </button>
            <h1 className="db-topnav-title">Dashboard</h1>
          </div>
          <div className="db-topnav-right">
            <button className="db-icon-btn" aria-label="Notifications">
              <Ic.Bell />
              {unread > 0 && <span className="db-notif-pip" />}
            </button>
            <button className="db-icon-btn" onClick={() => navigate('/profile')} aria-label="Profile">
              <Ic.Profile />
            </button>
            <div className="db-topnav-user" onClick={() => navigate('/profile')} role="button" tabIndex={0}>
              <div className="db-topnav-avi">{initials}</div>
              <span className="db-topnav-name">{username}</span>
            </div>
            <button className="db-logout-btn" onClick={handleLogout}>
              <Ic.Logout /> <span>Logout</span>
            </button>
          </div>
        </header>

        {/* content */}
        <main className="db-content">

          {/* ── WELCOME BANNER ── */}
          <section className="db-welcome">
            <div className="db-welcome-inner">
              <div className="db-welcome-avi">{initials}</div>
              <div>
                <h2 className="db-welcome-heading">👋 Welcome Back, {username}</h2>
                <p className="db-welcome-sub">
                  You have <strong>{active}</strong> active conversation{active !== 1 ? 's' : ''} and{' '}
                  <strong>{unread}</strong> unread message{unread !== 1 ? 's' : ''}.
                </p>
              </div>
            </div>
            <div className="db-welcome-bubbles" aria-hidden>
              <span className="db-bubble db-bubble-1">Hey! 👋</span>
              <span className="db-bubble db-bubble-2">Let's chat! 💬</span>
              <span className="db-bubble db-bubble-3">🚀</span>
            </div>
          </section>

          {/* ── STAT CARDS ── */}
          <section className="db-stats" aria-label="Statistics">
            {STATS.map(s => (
              <div key={s.label} className={`db-stat db-stat--${s.color}`}>
                <div className="db-stat-icon">{s.icon}</div>
                <div className="db-stat-body">
                  <span className="db-stat-val">{loading ? '—' : s.value}</span>
                  <span className="db-stat-lbl">{s.label}</span>
                </div>
                <div className="db-stat-glow" aria-hidden />
              </div>
            ))}
          </section>

          {/* ── RECENT CONVERSATIONS ── */}
          <section className="db-recent">
            <div className="db-recent-hd">
              <h3 className="db-recent-title">Recent Conversations</h3>
              <span className="db-recent-badge">{rooms.length} total</span>
            </div>

            {loading ? (
              <div className="db-conv-grid">
                {[1,2,3,4].map(i => <div key={i} className="db-conv-skel" />)}
              </div>
            ) : recent.length === 0 ? (
              <div className="db-empty">
                <Ic.Empty />
                <h4>No conversations yet</h4>
                <p>Click the + button in the sidebar to start chatting.</p>
              </div>
            ) : (
              <div className="db-conv-grid">
                {recent.map(r => (
                  <ConvCard key={getRoomId(r)} room={r} onOpen={() => openRoom(r)} />
                ))}
              </div>
            )}
          </section>

        </main>
      </div>
    </div>
  );
}

/* ────────────────────────────────────────────
   ConvCard
──────────────────────────────────────────── */
function ConvCard({ room, onOpen }) {
  const isDM   = (room.room_type || room.type) === 'direct';
  const name   = roomDisplayName(room);
  const inits  = name.slice(0, 2).toUpperCase();
  const ago    = timeAgo(room.updated_at);
  const unread = room.unread_count || 0;
  const memCnt = room.member_count ?? room.members?.length;

  return (
    <div className={`db-conv-card${isDM ? ' db-conv-card--dm' : ' db-conv-card--group'}`}>
      {/* avatar */}
      <div className="db-conv-avi-wrap">
        {room.avatar
          ? <img className="db-conv-avi-img" src={room.avatar} alt={name} />
          : <span className="db-conv-avi-txt">{inits}</span>}
        <span className={`db-conv-badge${isDM ? ' db-conv-badge--dm' : ' db-conv-badge--group'}`}>
          {isDM ? <Ic.DM size={10} /> : <Ic.Hash size={10} />}
        </span>
      </div>

      {/* info */}
      <div className="db-conv-info">
        <div className="db-conv-name-row">
          <span className="db-conv-name">{name}</span>
          {unread > 0 && <span className="db-conv-unread">{unread}</span>}
        </div>
        <span className="db-conv-type">{isDM ? 'Direct Message' : 'Group Chat'}</span>
        {!isDM && room.description && (
          <span className="db-conv-desc">{room.description}</span>
        )}
        {!isDM && memCnt && (
          <span className="db-conv-members">{memCnt} members</span>
        )}
        {ago && <span className="db-conv-time">Last active: {ago}</span>}
      </div>

      {/* cta */}
      <button className="db-conv-open-btn" onClick={onOpen}>
        Open Chat <Ic.Arrow />
      </button>
    </div>
  );
}

/* ────────────────────────────────────────────
   SidebarItem
──────────────────────────────────────────── */
function SidebarItem({ room, onClick }) {
  const name   = roomDisplayName(room);
  const inits  = name.slice(0, 2).toUpperCase();
  const unread = room.unread_count || 0;

  return (
    <button className="db-nav-item" onClick={onClick}>
      <div className="db-nav-avi">
        {room.avatar
          ? <img src={room.avatar} alt={name} />
          : <span>{inits}</span>}
      </div>
      <span className="db-nav-name">{name}</span>
      {unread > 0 && <span className="db-nav-badge">{unread}</span>}
    </button>
  );
}

export default Dashboard;
