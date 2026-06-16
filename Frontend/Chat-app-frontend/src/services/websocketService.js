/**
 * websocketService.js
 * ─────────────────────────────────────────────────────────
 * Wraps the native WebSocket API for Django Channels.
 *
 * Usage:
 *   const ws = new WebSocketService();
 *   ws.connect(roomId, token, { onMessage, onOpen, onClose, onError });
 *   ws.send({ type: 'send_message', content: 'Hello!' });
 *   ws.disconnect();
 * ─────────────────────────────────────────────────────────
 */

const WS_BASE = import.meta.env.VITE_WS_URL || 'ws://127.0.0.1:8000';

class WebSocketService {
  constructor() {
    this.socket    = null;
    this.roomId    = null;
    this.callbacks = {};
    this._reconnectTimer = null;
    this._reconnectDelay = 3000;
    this._shouldReconnect = false;
  }

  /**
   * Open a WebSocket connection to a chat room.
   * @param {string|number} roomId
   * @param {string} token  — JWT access token
   * @param {object} callbacks — { onMessage, onOpen, onClose, onError }
   */
  connect(roomId, token, callbacks = {}) {
    this.disconnect();           // clean up any existing socket
    this.roomId    = roomId;
    this.callbacks = callbacks;
    this._shouldReconnect = true;

    const url = `${WS_BASE}/ws/chat/${roomId}/?token=${token}`;
    this.socket = new WebSocket(url);

    this.socket.onopen = (e) => {
      console.log(`[WS] Connected to room ${roomId}`);
      callbacks.onOpen?.(e);
    };

    this.socket.onmessage = (e) => {
      try {
        const data = JSON.parse(e.data);
        callbacks.onMessage?.(data);
      } catch {
        console.warn('[WS] Non-JSON message:', e.data);
      }
    };

    this.socket.onerror = (e) => {
      console.error('[WS] Error:', e);
      callbacks.onError?.(e);
    };

    this.socket.onclose = (e) => {
      console.log('[WS] Closed:', e.code, e.reason);
      callbacks.onClose?.(e);
      if (this._shouldReconnect && e.code !== 1000) {
        this._scheduleReconnect(token);
      }
    };
  }

  /** Send a structured JSON message to the server */
  send(payload) {
    if (this.socket?.readyState === WebSocket.OPEN) {
      this.socket.send(JSON.stringify(payload));
    } else {
      console.warn('[WS] Cannot send — socket not open');
    }
  }

  /* ── Convenience senders ── */
  sendMessage(content, roomId)    { this.send({ type: 'send_message',    content, room_id: roomId }); }
  typingStart(roomId)             { this.send({ type: 'typing_start',    room_id: roomId }); }
  typingStop(roomId)              { this.send({ type: 'typing_stop',     room_id: roomId }); }
  markRead(messageId)             { this.send({ type: 'mark_read',       message_id: messageId }); }
  editMessage(messageId, content) { this.send({ type: 'edit_message',    message_id: messageId, content }); }
  deleteMessage(messageId)        { this.send({ type: 'delete_message',  message_id: messageId }); }

  /** Gracefully close the connection */
  disconnect() {
    this._shouldReconnect = false;
    clearTimeout(this._reconnectTimer);
    if (this.socket) {
      this.socket.close(1000, 'Client disconnect');
      this.socket = null;
    }
  }

  get isConnected() {
    return this.socket?.readyState === WebSocket.OPEN;
  }

  _scheduleReconnect(token) {
    console.log(`[WS] Reconnecting in ${this._reconnectDelay}ms…`);
    this._reconnectTimer = setTimeout(() => {
      if (this._shouldReconnect) {
        this.connect(this.roomId, token, this.callbacks);
      }
    }, this._reconnectDelay);
  }
}

// Export a singleton instance
export const wsService = new WebSocketService();
export default WebSocketService;
