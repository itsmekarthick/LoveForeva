import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

interface DateIdea {
  id: string;
  title: string;
  category: string;
  estimated_cost: number | null;
  created_at: string | null;
  // AI-generated fields
  description?: string;
  durationMinutes?: number;
  itinerary?: { step: number; time: string; activity: string }[];
  whatToBring?: string[];
  tips?: string;
}

interface DateIdeasState {
  ideas: DateIdea[];
  generatedIdeas: any[];
  loading: boolean;
  generating: boolean;
  error: string | null;
  filterCategory: string;
}

const initialState: DateIdeasState = {
  ideas: [],
  generatedIdeas: [],
  loading: false,
  generating: false,
  error: null,
  filterCategory: 'all',
};

export const fetchDateIdeas = createAsyncThunk(
  'dateIdeas/fetch',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get('/dates/history');
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.detail || 'Failed to fetch date ideas');
    }
  }
);

export const generateDateIdeas = createAsyncThunk(
  'dateIdeas/generate',
  async (
    params: { budget_min?: number; budget_max?: number; category?: string; location?: string },
    { rejectWithValue }
  ) => {
    try {
      const response = await api.post('/dates/generate-ideas', params);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.detail || 'Failed to generate date ideas');
    }
  }
);

export const saveDateIdea = createAsyncThunk(
  'dateIdeas/save',
  async (
    data: { title: string; description?: string; category?: string; estimated_cost?: number; location?: string },
    { rejectWithValue }
  ) => {
    try {
      const response = await api.post('/dates', data);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.detail || 'Failed to save date idea');
    }
  }
);

const dateIdeasSlice = createSlice({
  name: 'dateIdeas',
  initialState,
  reducers: {
    setFilterCategory: (state, action) => {
      state.filterCategory = action.payload;
    },
    clearGeneratedIdeas: (state) => {
      state.generatedIdeas = [];
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchDateIdeas.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchDateIdeas.fulfilled, (state, action) => {
        state.ideas = action.payload;
        state.loading = false;
      })
      .addCase(fetchDateIdeas.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(generateDateIdeas.pending, (state) => {
        state.generating = true;
        state.error = null;
      })
      .addCase(generateDateIdeas.fulfilled, (state, action) => {
        state.generatedIdeas = action.payload.ideas || [];
        state.generating = false;
      })
      .addCase(generateDateIdeas.rejected, (state, action) => {
        state.generating = false;
        state.error = action.payload as string;
      })
      .addCase(saveDateIdea.fulfilled, (state, action) => {
        state.ideas.unshift(action.payload);
      });
  },
});

export const { setFilterCategory, clearGeneratedIdeas, clearError } = dateIdeasSlice.actions;

export default dateIdeasSlice.reducer;
