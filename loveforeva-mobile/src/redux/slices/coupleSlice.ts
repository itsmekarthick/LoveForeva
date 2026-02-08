import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { apiClient } from '../../services/api';

export interface Couple {
  id: string;
  couple_name: string | null;
  relationship_status: string;
  first_date: string | null;
  engagement_date: string | null;
  wedding_date: string | null;
  days_together: number;
  years_together: number;
  created_at: string;
  updated_at: string;
}

export interface CoupleState {
  current: Couple | null;
  isLoading: boolean;
  error: string | null;
}

const initialState: CoupleState = {
  current: null,
  isLoading: false,
  error: null,
};

export const fetchCurrentCouple = createAsyncThunk(
  'couple/fetchCurrent',
  async (_, { rejectWithValue }) => {
    try {
      const response = await apiClient.getCurrentCouple();
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.detail || 'Failed to fetch couple');
    }
  }
);

export const createCoupleConnection = createAsyncThunk(
  'couple/create',
  async (
    { partnerEmail, coupleName }: { partnerEmail: string; coupleName?: string },
    { rejectWithValue }
  ) => {
    try {
      const response = await apiClient.createCouple(partnerEmail, coupleName);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.detail || 'Failed to create couple');
    }
  }
);

const coupleSlice = createSlice({
  name: 'couple',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    clearCouple: (state) => {
      state.current = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCurrentCouple.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchCurrentCouple.fulfilled, (state, action) => {
        state.isLoading = false;
        state.current = action.payload;
      })
      .addCase(fetchCurrentCouple.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    builder
      .addCase(createCoupleConnection.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(createCoupleConnection.fulfilled, (state, action) => {
        state.isLoading = false;
        state.current = action.payload;
      })
      .addCase(createCoupleConnection.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });
  },
});

export const { clearError, clearCouple } = coupleSlice.actions;
export default coupleSlice.reducer;
