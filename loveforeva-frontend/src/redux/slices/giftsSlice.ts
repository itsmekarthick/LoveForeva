import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

interface Gift {
  id: string;
  gift_name: string;
  occasion: string;
  category: string;
  price: number | null;
  status: 'wishlist' | 'purchased' | 'delivered';
  recipient_rating: number | null;
  occasion_date: string | null;
}

interface GiftsState {
  gifts: Gift[];
  loading: boolean;
  error: string | null;
  filterStatus: string;
}

const initialState: GiftsState = {
  gifts: [],
  loading: false,
  error: null,
  filterStatus: 'all',
};

export const fetchGifts = createAsyncThunk(
  'gifts/fetch',
  async (status?: string, { rejectWithValue }: any = {}) => {
    try {
      const params = status && status !== 'all' ? { status } : {};
      const response = await api.get('/gifts', { params });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.detail || 'Failed to fetch gifts');
    }
  }
);

export const createGift = createAsyncThunk(
  'gifts/create',
  async (
    data: {
      recipient_user_id: string;
      gift_name: string;
      description?: string;
      category?: string;
      occasion?: string;
      occasion_date?: string;
      price?: number;
      vendor?: string;
      status?: string;
    },
    { rejectWithValue }
  ) => {
    try {
      const response = await api.post('/gifts', data);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.detail || 'Failed to create gift');
    }
  }
);

export const updateGiftStatus = createAsyncThunk(
  'gifts/updateStatus',
  async ({ id, status }: { id: string; status: string }, { rejectWithValue }) => {
    try {
      const response = await api.put(`/gifts/${id}`, { status });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.detail || 'Failed to update gift');
    }
  }
);

export const deleteGift = createAsyncThunk(
  'gifts/delete',
  async (id: string, { rejectWithValue }) => {
    try {
      await api.delete(`/gifts/${id}`);
      return id;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.detail || 'Failed to delete gift');
    }
  }
);

const giftsSlice = createSlice({
  name: 'gifts',
  initialState,
  reducers: {
    setFilterStatus: (state, action) => {
      state.filterStatus = action.payload;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchGifts.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchGifts.fulfilled, (state, action) => {
        state.gifts = action.payload;
        state.loading = false;
      })
      .addCase(fetchGifts.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(createGift.fulfilled, (state, action) => {
        state.gifts.unshift(action.payload);
      })
      .addCase(updateGiftStatus.fulfilled, (state, action) => {
        const index = state.gifts.findIndex((g) => g.id === action.payload.id);
        if (index !== -1) {
          state.gifts[index] = { ...state.gifts[index], ...action.payload };
        }
      })
      .addCase(deleteGift.fulfilled, (state, action) => {
        state.gifts = state.gifts.filter((g) => g.id !== action.payload);
      });
  },
});

export const { setFilterStatus, clearError } = giftsSlice.actions;

export default giftsSlice.reducer;
