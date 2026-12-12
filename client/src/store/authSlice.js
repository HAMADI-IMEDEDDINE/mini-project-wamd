import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { authApi } from '../api/client.js';

// ─── Helpers ─────────────────────────────────────────────────────────────────
function extractError(error) {
  return (
    error.response?.data?.error?.message ||
    error.response?.data?.error?.code ||
    error.message ||
    'An unexpected error occurred.'
  );
}

function persist(token, user) {
  localStorage.setItem('technest_token', token);
  localStorage.setItem('technest_user', JSON.stringify(user));
}

function clear() {
  localStorage.removeItem('technest_token');
  localStorage.removeItem('technest_user');
}

// ─── Thunks ──────────────────────────────────────────────────────────────────
export const registerUser = createAsyncThunk(
  'auth/register',
  async (credentials, { rejectWithValue }) => {
    try {
      const { data } = await authApi.register(credentials);
      return data.user;
    } catch (err) {
      return rejectWithValue(extractError(err));
    }
  }
);

export const loginUser = createAsyncThunk(
  'auth/login',
  async (credentials, { rejectWithValue }) => {
    try {
      const { data } = await authApi.login(credentials);
      persist(data.token, data.user);
      return { token: data.token, user: data.user };
    } catch (err) {
      return rejectWithValue(extractError(err));
    }
  }
);

// ─── Initial State ───────────────────────────────────────────────────────────
function loadStoredUser() {
  try {
    const raw = localStorage.getItem('technest_user');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

const initialState = {
  token: localStorage.getItem('technest_token') || null,
  user: loadStoredUser(),
  loading: false,
  error: null,
  successMessage: null,
};

// ─── Slice ───────────────────────────────────────────────────────────────────
const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    logout(state) {
      state.token = null;
      state.user = null;
      state.error = null;
      state.successMessage = null;
      clear();
    },
    clearAuthError(state) {
      state.error = null;
    },
    clearAuthSuccess(state) {
      state.successMessage = null;
    },
    // Called by the axios response interceptor when a 401 is received
    forceLogout(state) {
      state.token = null;
      state.user = null;
    },
  },
  extraReducers: (builder) => {
    // ── Register ──
    builder
      .addCase(registerUser.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.successMessage = null;
      })
      .addCase(registerUser.fulfilled, (state) => {
        state.loading = false;
        state.successMessage = 'Registration successful! Please sign in.';
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });

    // ── Login ──
    builder
      .addCase(loginUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.loading = false;
        state.token = action.payload.token;
        state.user = action.payload.user;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { logout, clearAuthError, clearAuthSuccess, forceLogout } = authSlice.actions;
export default authSlice.reducer;
