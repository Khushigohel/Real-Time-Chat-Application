import api from '../api/axios';

/** GET  /api/auth/profile/   — fetch current user */
export const getProfile = () => api.get('auth/profile/');

/** PUT  /api/auth/profile/   — update profile fields */
export const updateProfile = (data) => api.put('auth/profile/', data);

/** POST /api/auth/avatar/    — upload profile image */
export const uploadAvatar = (file) => {
  const form = new FormData();
  form.append('avatar', file);
  return api.post('auth/avatar/', form, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
};

/** GET  /api/auth/users/?search=<q>  — search users for member picker */
export const searchUsers = (query = '') =>
  api.get('auth/users/', { params: { search: query } });
