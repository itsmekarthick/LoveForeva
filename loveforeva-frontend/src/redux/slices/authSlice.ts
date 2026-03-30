import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';
import { setUser } from './userSlice';

interface AuthState {
  isAuthenticated: boolean;
  token: string | null;
  loading: boolean;
  error: string | null;
}

const initialState: AuthState = {
  isAuthenticated: !!localStorage.getItem('accessToken'),
  token: localStorage.getItem('accessToken') || null,
  loading: false,
  error: null,
};

function extractError(error: any, fallback: string): string {
  const detail = error.response?.data?.detail;
  if (!detail) return fallback;
  if (typeof detail === 'string') return detail;
  if (Array.isArray(detail)) {
    return detail.map((d: any) => {
      const field = d.loc?.[d.loc.length - 1] || '';
      const label = field
        ? field.replace(/_/g, ' ').replace(/\b\w/g, (c: string) => c.toUpperCase())
        : '';
      const msg = (d.msg || d.message || '').replace(/^String /i, '').replace(/^Value /i, '');
      return label ? `${label} ${msg}` : msg;
    }).join('. ');
  }
  return fallback;
}

export const signIn = createAsyncThunk(
  'auth/signIn',
  async (credentials: { email: string; password: string }, { dispatch, rejectWithValue }) => {
    try {
      const response = await api.post('/auth/signin', credentials);
      if (response.data.user) dispatch(setUser(response.data.user));
      return { token: response.data.access_token };
    } catch (error: any) {
      return rejectWithValue(extractError(error, 'Login failed'));
    }
  }
);

export const signUp = createAsyncThunk(
  'auth/signUp',
  async (
    data: { email: string; password: string; password_confirm: string; first_name: string; last_name: string },
    { dispatch, rejectWithValue }
  ) => {
    try {
      const response = await api.post('/auth/signup', data);
      if (response.data.user) dispatch(setUser(response.data.user));
      return { token: response.data.access_token };
    } catch (error: any) {
      return rejectWithValue(extractError(error, 'Signup failed'));
    }
  }
);

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    logout: (state) => {
      state.isAuthenticated = false;
      state.token = null;
      state.error = null;
      localStorage.removeItem('accessToken');
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(signIn.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(signIn.fulfilled, (state, action) => {
        state.isAuthenticated = true;
        state.token = action.payload.token;
        state.loading = false;
        localStorage.setItem('accessToken', action.payload.token);
      })
      .addCase(signIn.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(signUp.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(signUp.fulfilled, (state, action) => {
        state.isAuthenticated = true;
        state.token = action.payload.token;
        state.loading = false;
        localStorage.setItem('accessToken', action.payload.token);
      })
      .addCase(signUp.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export const { logout, clearError } = authSlice.actions;

export default authSlice.reducer;
