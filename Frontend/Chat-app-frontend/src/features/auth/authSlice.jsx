import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { registerUser, uploadAvatar, fetchProfile, loginUser } from '../authAPI';

/* ─────────────────────────────────────────
   Async Thunks
───────────────────────────────────────── */

/**
 * Register a new user.
 * On success, stores access + refresh tokens in localStorage.
 * If an avatar file is provided, uploads it right after registration.
 */
export const registerThunk = createAsyncThunk(
  'auth/register',
  async ({ formData, avatarFile }, { rejectWithValue }) => {
    try {
      // Step 1: Create account
      const { data } = await registerUser(formData);

      // Step 2: Persist tokens returned by the backend
      if (data.access)  localStorage.setItem('access',  data.access);
      if (data.refresh) localStorage.setItem('refresh', data.refresh);

      // Step 3: Upload avatar (optional)
      if (avatarFile) {
        try {
          await uploadAvatar(avatarFile);
        } catch {
          // Avatar upload failure is non-fatal — account is already created
          console.warn('Avatar upload failed, but account was created successfully.');
        }
      }

      return data; // { access, refresh, user: { id, username, email, ... } }
    } catch (err) {
      // Extract Django REST Framework field errors or detail messages
      const errorData = err?.response?.data;
      return rejectWithValue(errorData || { detail: 'Registration failed. Please try again.' });
    }
  }
);

/**
 * Login an existing user.
 * POST /api/auth/login/ → { access, refresh, user? }
 */
export const loginThunk = createAsyncThunk(
  'auth/login',
  async (credentials, { rejectWithValue }) => {
    try {
      const { data } = await loginUser(credentials);
      if (data.access)  localStorage.setItem('access',  data.access);
      if (data.refresh) localStorage.setItem('refresh', data.refresh);
      return data; // { access, refresh, user? }
    } catch (err) {
      const errorData = err?.response?.data;
      return rejectWithValue(errorData || { detail: 'Invalid credentials. Please try again.' });
    }
  }
);

/**
 * Fetch the current user's profile.
 */
export const fetchProfileThunk = createAsyncThunk(
  'auth/fetchProfile',
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await fetchProfile();
      return data;
    } catch (err) {
      return rejectWithValue(err?.response?.data || { detail: 'Failed to load profile.' });
    }
  }
);

/* ─────────────────────────────────────────
   Slice
───────────────────────────────────────── */
const authSlice = createSlice({
  name: 'auth',
  initialState: {
    user:         null,
    accessToken:  localStorage.getItem('access')  || null,
    refreshToken: localStorage.getItem('refresh') || null,
    loading:      false,
    error:        null,
    registered:   false,
    loggedIn:     false,
  },
  reducers: {
    logout(state) {
      state.user         = null;
      state.accessToken  = null;
      state.refreshToken = null;
      state.registered   = false;
      state.loggedIn     = false;
      state.error        = null;
      localStorage.removeItem('access');
      localStorage.removeItem('refresh');
    },
    clearAuthError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    /* ── Register ── */
    builder
      .addCase(registerThunk.pending, (state) => {
        state.loading    = true;
        state.error      = null;
        state.registered = false;
      })
      .addCase(registerThunk.fulfilled, (state, action) => {
        state.loading      = false;
        state.registered   = true;
        state.accessToken  = action.payload.access  || null;
        state.refreshToken = action.payload.refresh || null;
        state.user         = action.payload.user    || null;
      })
      .addCase(registerThunk.rejected, (state, action) => {
        state.loading    = false;
        state.registered = false;
        state.error      = action.payload;
      });

    /* ── Fetch Profile ── */
    builder
      .addCase(fetchProfileThunk.pending, (state) => {
        state.loading = true;
        state.error   = null;
      })
      .addCase(fetchProfileThunk.fulfilled, (state, action) => {
        state.loading = false;
        state.user    = action.payload;
      })
      .addCase(fetchProfileThunk.rejected, (state, action) => {
        state.loading = false;
        state.error   = action.payload;
      });

    /* ── Login ── */
    builder
      .addCase(loginThunk.pending, (state) => {
        state.loading  = true;
        state.error    = null;
        state.loggedIn = false;
      })
      .addCase(loginThunk.fulfilled, (state, action) => {
        state.loading      = false;
        state.loggedIn     = true;
        state.accessToken  = action.payload.access  || null;
        state.refreshToken = action.payload.refresh || null;
        state.user         = action.payload.user    || null;
      })
      .addCase(loginThunk.rejected, (state, action) => {
        state.loading  = false;
        state.loggedIn = false;
        state.error    = action.payload;
      });
  },
});

export const { logout, clearAuthError } = authSlice.actions;
export default authSlice.reducer;
