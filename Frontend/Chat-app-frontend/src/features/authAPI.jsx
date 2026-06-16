import api from '../api/axios';

/**
 * POST /api/auth/register/
 * Payload: { username, email, password, full_name }
 */
export const registerUser = (data) =>
  api.post('auth/register/', data);

/**
 * POST /api/auth/login/
 * Payload: { username, password }  (Django SimpleJWT default)
 */
export const loginUser = (data) =>
  api.post('auth/login/', data);

/**
 * POST /api/auth/avatar/
 * Payload: FormData with key "avatar"
 * Requires auth token (set automatically by interceptor)
 */
export const uploadAvatar = (file) => {
  const formData = new FormData();
  formData.append('avatar', file);
  return api.post('auth/avatar/', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
};

/**
 * GET /api/auth/profile/
 * Fetch logged-in user profile
 */
export const fetchProfile = () =>
  api.get('auth/profile/');
