import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

interface User {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  profile_picture?: string;
  relationship_start_date?: string;
  partner_name?: string;
  phone?: string;
  notifications_enabled?: boolean;
  privacy_settings?: {
    profile_public?: boolean;
    show_relationship_timeline?: boolean;
  };
}

interface UserState {
  user: User | null;
  loading: boolean;
  error: string | null;
}

const initialState: UserState = {
  user: null,
  loading: false,
  error: null,
};

export const fetchMe = createAsyncThunk('user/fetchMe', async (_, { rejectWithValue }) => {
  try {
    const response = await api.get('/users/me');
    return response.data;
  } catch (error: any) {
    return rejectWithValue(error.response?.data?.detail || 'Failed to fetch user');
  }
});

const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    fetchUserStart: (state) => {
      state.loading = true;
      state.error = null;
    },
    fetchUserSuccess: (state, action: any) => {
      state.user = action.payload;
      state.loading = false;
    },
    fetchUserFailure: (state, action: any) => {
      state.loading = false;
      state.error = action.payload;
    },
    updateUserStart: (state) => {
      state.loading = true;
      state.error = null;
    },
    updateUserSuccess: (state, action: any) => {
      state.user = action.payload;
      state.loading = false;
    },
    updateUserFailure: (state, action: any) => {
      state.loading = false;
      state.error = action.payload;
    },
    setUser: (state, action: any) => {
      state.user = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchMe.pending, (state) => { state.loading = true; })
      .addCase(fetchMe.fulfilled, (state, action) => { state.user = action.payload; state.loading = false; })
      .addCase(fetchMe.rejected, (state) => { state.loading = false; });
  },
});

export const {
  fetchUserStart,
  fetchUserSuccess,
  fetchUserFailure,
  updateUserStart,
  updateUserSuccess,
  updateUserFailure,
  setUser,
} = userSlice.actions;

export default userSlice.reducer;
