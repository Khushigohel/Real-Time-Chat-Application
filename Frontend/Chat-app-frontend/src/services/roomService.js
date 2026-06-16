import api from '../api/axios';

/**
 * GET  /api/rooms/          — list all accessible rooms
 */
export const getRooms = () => api.get('rooms/');

/**
 * POST /api/rooms/create/   — create a new room
 * data: { name, room_type, description, members: [userId,...], avatar?: File }
 * Sends multipart/form-data when an avatar file is present, otherwise JSON.
 */
export const createRoom = (data) => {
  if (data.avatar instanceof File) {
    const fd = new FormData();
    Object.entries(data).forEach(([k, v]) => {
      if (k === 'members') {
        v.forEach((id) => fd.append('members', id));
      } else if (v !== undefined && v !== null) {
        fd.append(k, v);
      }
    });
    return api.post('rooms/create/', fd, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  }
  return api.post('rooms/create/', data);
};

/**
 * GET  /api/rooms/<uuid>/   — get single room detail
 */
export const getRoom = (roomId) => api.get(`rooms/${roomId}/`);

/**
 * POST /api/rooms/add-member/   — add member to a room
 * data: { room_id, user_id }
 */
export const addMember = (roomId, userId) =>
  api.post('rooms/add-member/', { room_id: roomId, user_id: userId });

/**
 * POST /api/rooms/remove-member/  — remove member from a room
 * data: { room_id, user_id }
 */
export const removeMember = (roomId, userId) =>
  api.post('rooms/remove-member/', { room_id: roomId, user_id: userId });
