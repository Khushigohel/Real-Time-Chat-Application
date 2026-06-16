import api from '../api/axios';

/**
 * GET  /api/messages/<room_id>/
 * List messages for a room. Supports ?page=1&page_size=50
 */
export const getMessages = (roomId, params = {}) =>
  api.get(`messages/${roomId}/`, { params });

/**
 * POST /api/messages/send/
 * Send a text message.
 * data: { room_id, content }
 */
export const sendMessage = (roomId, content) =>
  api.post('messages/send/', { room_id: roomId, content });

/**
 * POST /api/messages/upload/
 * Send a file message (multipart/form-data).
 * FormData: { room_id, file, content? }
 */
export const sendFile = (roomId, file, content = '') => {
  const form = new FormData();
  form.append('room_id', roomId);
  form.append('file', file);
  if (content) form.append('content', content);
  return api.post('messages/upload/', form, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
};

/**
 * DELETE /api/messages/delete/<message_id>/
 * Delete a message by its UUID.
 */
export const deleteMessage = (messageId) =>
  api.delete(`messages/delete/${messageId}/`);

/**
 * POST /api/messages/mark-read/
 * Mark a message as read.
 * data: { message_id }
 */
export const markRead = (messageId) =>
  api.post('messages/mark-read/', { message_id: messageId });

/**
 * GET  /api/messages/room/<room_id>/
 * Alternative room messages endpoint.
 */
export const getRoomMessages = (roomId, params = {}) =>
  api.get(`messages/room/${roomId}/`, { params });
