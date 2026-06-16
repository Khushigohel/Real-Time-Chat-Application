import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import Layout from '../components/layout/Layout';
import ChatHeader from '../components/chat/ChatHeader';
import MessageList from '../components/chat/MessageList';
import MessageInput from '../components/chat/MessageInput';
import Loader from '../components/common/Loader';
import { getRoom } from '../services/roomService';
import { getMessages, sendMessage as restSendMessage, sendFile } from '../services/messageService';
import { wsService } from '../services/websocketService';
import '../css/ChatRoom.css';

function ChatRoom() {
  const { roomId }    = useParams();
  const navigate      = useNavigate();
  const token         = useSelector((s) => s.auth?.accessToken) || localStorage.getItem('access');
  const currentUser   = useSelector((s) => s.auth?.user);

  const [messages,    setMessages]    = useState([]);
  const [typingUsers, setTypingUsers] = useState([]);
  const [wsConnected, setWsConnected] = useState(false);
  const [loading,     setLoading]     = useState(true);
  const [error,       setError]       = useState(null);
  const [room,        setRoom]        = useState(null);
  const [members,     setMembers]     = useState([]);

  // ── Use a ref for the WS message handler to avoid stale closures ──
  const handleWsMessageRef = useRef(null);

  /* ── Load room + messages on mount ── */
  useEffect(() => {
    if (!roomId) return;
    setLoading(true);
    setError(null);

    Promise.all([
      getRoom(roomId),
      getMessages(roomId, { page: 1, page_size: 50 }),
    ])
      .then(([roomRes, msgRes]) => {
        console.log('[ChatRoom] getRoom response:', roomRes.data);

        // Handle both flat { id, display_name, ... }
        // and nested { room: {...}, members: [...] } shapes
        const raw        = roomRes.data;
        const roomData   = raw?.room  ?? raw;
        const memberData = raw?.members ?? roomData?.members ?? [];

        setRoom(roomData);
        setMembers(memberData);

        const msgs = msgRes.data?.results || msgRes.data || [];
        setMessages(Array.isArray(msgs) ? msgs : []);
      })
      .catch((err) => {
        console.error('[ChatRoom] load error:', err);
        setError('Failed to load this room. It may not exist.');
      })
      .finally(() => setLoading(false));
  }, [roomId]);

  /* ── WebSocket message handler (kept fresh via ref) ── */
  handleWsMessageRef.current = useCallback((evt) => {
    console.log('[WS] incoming:', evt);
    switch (evt.type) {
      case 'new_message':
        setMessages((p) => {
          // Avoid duplicates (REST fallback may have already added it)
          if (p.some((m) => m.id === evt.message?.id)) return p;
          return [...p, evt.message];
        });
        break;
      case 'message_edited':
        setMessages((p) => p.map((m) => m.id === evt.message?.id ? evt.message : m));
        break;
      case 'message_deleted':
        setMessages((p) => p.filter((m) => m.id !== evt.message_id));
        break;
      case 'user_typing':
        setTypingUsers((p) => p.includes(evt.user) ? p : [...p, evt.user]);
        break;
      case 'user_stop_typing':
        setTypingUsers((p) => p.filter((u) => u !== evt.user));
        break;
      default:
        break;
    }
  }, []);

  /* ── WebSocket connection ── */
  useEffect(() => {
    if (!roomId || !token) return;

    wsService.connect(roomId, token, {
      onOpen:    ()    => { console.log('[WS] open'); setWsConnected(true); },
      onClose:   ()    => { console.log('[WS] closed'); setWsConnected(false); },
      onError:   (err) => { console.error('[WS] error', err); setWsConnected(false); },
      // Route through the ref so the handler is always fresh
      onMessage: (evt) => handleWsMessageRef.current?.(evt),
    });

    return () => wsService.disconnect();
  }, [roomId, token]);

  /* ── Send handler ── */
  const handleSend = useCallback((content, file) => {
    if (file) {
      // File upload → REST API (WS will broadcast it back)
      sendFile(roomId, file, content)
        .then(({ data }) => {
          // If WS is down, add the message directly to the list
          if (!wsService.isConnected && data) {
            setMessages((p) => [...p, data]);
          }
        })
        .catch((err) => console.error('[ChatRoom] file send error:', err));
      return;
    }

    if (!content.trim()) return;

    if (wsService.isConnected) {
      // Primary path: send via WebSocket (real-time)
      wsService.sendMessage(content, roomId);
    } else {
      // Fallback path: send via REST API when WS is not connected
      console.warn('[ChatRoom] WS not connected — falling back to REST');
      restSendMessage(roomId, content)
        .then(({ data }) => {
          if (data) setMessages((p) => [...p, data]);
        })
        .catch((err) => console.error('[ChatRoom] REST send error:', err));
    }
  }, [roomId]);

  const handleTyping    = useCallback(() => wsService.typingStart(roomId), [roomId]);
  const handleStopType  = useCallback(() => wsService.typingStop(roomId),  [roomId]);

  /* ── Loading / Error states ── */
  if (loading) return <Loader size="lg" fullscreen text="Loading chat…" />;

  if (error) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f7f6f0', flexDirection: 'column', gap: 16 }}>
        <p style={{ color: '#78716c', fontSize: '1rem' }}>{error}</p>
        <button
          onClick={() => navigate('/dashboard')}
          style={{ padding: '10px 24px', borderRadius: 10, border: 'none', background: '#0f7b5e', color: '#fff', fontWeight: 700, cursor: 'pointer' }}
        >
          ← Back to Dashboard
        </button>
      </div>
    );
  }

  return (
    <Layout pageTitle={room?.display_name || room?.name || 'Chat'}>
      <div className="chatroom-shell">
        <ChatHeader
          room={room}
          members={members}
          wsConnected={wsConnected}
          currentUser={currentUser}
          onBack={() => navigate('/dashboard')}
        />
        <MessageList
          messages={messages}
          currentUserId={currentUser?.id}
          typingUsers={typingUsers}
          roomId={roomId}
        />
        <MessageInput
          onSend={handleSend}
          onTyping={handleTyping}
          onStopTyping={handleStopType}
          disabled={false}           /* allow typing even while WS is connecting */
          wsConnected={wsConnected}  /* passed for UI hint only */
        />
      </div>
    </Layout>
  );
}

export default ChatRoom;
