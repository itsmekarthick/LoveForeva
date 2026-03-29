import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import apiv2 from '../../services/apiv2';

export interface ItineraryActivity {
  id: string;
  step_number: number;
  time: string | null;
  activity: string;
  description: string | null;
  location: string | null;
  estimated_cost: number | null;
  duration_minutes: number | null;
}

export interface ItineraryDay {
  id: string;
  day_number: number;
  date: string | null;
  title: string | null;
  notes: string | null;
  activities: ItineraryActivity[];
}

export interface Itinerary {
  id: string;
  title: string;
  description: string | null;
  category: string;
  itinerary_type: string;
  estimated_cost: number | null;
  location: string | null;
  start_date: string | null;
  end_date: string | null;
  status: string;
  is_ai_generated: boolean;
  tags?: string[];
  what_to_bring?: string[];
  tips?: string | null;
  days?: ItineraryDay[];
  created_at: string;
}

interface ItineraryState {
  itineraries: Itinerary[];
  currentItinerary: Itinerary | null;
  generatedIdeas: any[];
  loading: boolean;
  generating: boolean;
  error: string | null;
}

const initialState: ItineraryState = {
  itineraries: [],
  currentItinerary: null,
  generatedIdeas: [],
  loading: false,
  generating: false,
  error: null,
};

export const fetchItineraries = createAsyncThunk(
  'itinerary/fetchAll',
  async (groupId: string, { rejectWithValue }) => {
    try {
      const response = await apiv2.get(`/groups/${groupId}/itineraries`);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.detail || 'Failed to fetch itineraries');
    }
  }
);

export const fetchItinerary = createAsyncThunk(
  'itinerary/fetchOne',
  async ({ groupId, itineraryId }: { groupId: string; itineraryId: string }, { rejectWithValue }) => {
    try {
      const response = await apiv2.get(`/groups/${groupId}/itineraries/${itineraryId}`);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.detail || 'Failed to fetch itinerary');
    }
  }
);

export const createItinerary = createAsyncThunk(
  'itinerary/create',
  async ({ groupId, data }: { groupId: string; data: any }, { rejectWithValue }) => {
    try {
      const response = await apiv2.post(`/groups/${groupId}/itineraries`, data);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.detail || 'Failed to create itinerary');
    }
  }
);

export const generateItinerary = createAsyncThunk(
  'itinerary/generate',
  async (
    { groupId, params }: { groupId: string; params: { budget_min?: number; budget_max?: number; category?: string; location?: string; duration_days?: number; preferences?: any } },
    { rejectWithValue }
  ) => {
    try {
      const response = await apiv2.post(`/groups/${groupId}/itineraries/generate`, params);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.detail || 'Failed to generate itinerary');
    }
  }
);

// Personal (solo) thunks
export const fetchPersonalItineraries = createAsyncThunk('itinerary/fetchPersonal', async (_, { rejectWithValue }) => {
  try { return (await apiv2.get('/personal/itineraries')).data; }
  catch (e: any) { return rejectWithValue(e.response?.data?.detail || 'Failed'); }
});

export const createPersonalItinerary = createAsyncThunk('itinerary/createPersonal', async (data: any, { rejectWithValue }) => {
  try { return (await apiv2.post('/personal/itineraries', data)).data; }
  catch (e: any) { return rejectWithValue(e.response?.data?.detail || 'Failed'); }
});

export const generatePersonalItinerary = createAsyncThunk(
  'itinerary/generatePersonal',
  async (params: { budget_min?: number; budget_max?: number; category?: string; location?: string; duration_days?: number }, { rejectWithValue }) => {
    try { return (await apiv2.post('/personal/itineraries/generate', params)).data; }
    catch (e: any) { return rejectWithValue(e.response?.data?.detail || 'Failed'); }
  }
);

export const deletePersonalItinerary = createAsyncThunk('itinerary/deletePersonal', async (id: string, { rejectWithValue }) => {
  try { await apiv2.delete(`/personal/itineraries/${id}`); return id; }
  catch (e: any) { return rejectWithValue(e.response?.data?.detail || 'Failed'); }
});

export const deleteItinerary = createAsyncThunk(
  'itinerary/delete',
  async ({ groupId, itineraryId }: { groupId: string; itineraryId: string }, { rejectWithValue }) => {
    try {
      await apiv2.delete(`/groups/${groupId}/itineraries/${itineraryId}`);
      return itineraryId;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.detail || 'Failed to delete itinerary');
    }
  }
);

const itinerarySlice = createSlice({
  name: 'itinerary',
  initialState,
  reducers: {
    clearCurrentItinerary: (state) => { state.currentItinerary = null; },
    clearGeneratedIdeas: (state) => { state.generatedIdeas = []; },
    clearItineraries: (state) => { state.itineraries = []; state.currentItinerary = null; state.generatedIdeas = []; },
    clearError: (state) => { state.error = null; },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchItineraries.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(fetchItineraries.fulfilled, (state, action) => { state.itineraries = action.payload; state.loading = false; })
      .addCase(fetchItineraries.rejected, (state, action) => { state.loading = false; state.error = action.payload as string; })
      .addCase(fetchItinerary.pending, (state) => { state.loading = true; })
      .addCase(fetchItinerary.fulfilled, (state, action) => { state.currentItinerary = action.payload; state.loading = false; })
      .addCase(fetchItinerary.rejected, (state, action) => { state.loading = false; state.error = action.payload as string; })
      .addCase(createItinerary.fulfilled, (state, action) => { state.itineraries.unshift(action.payload); })
      .addCase(generateItinerary.pending, (state) => { state.generating = true; state.error = null; })
      .addCase(generateItinerary.fulfilled, (state, action) => { state.generatedIdeas = action.payload.ideas || []; state.generating = false; })
      .addCase(generateItinerary.rejected, (state, action) => { state.generating = false; state.error = action.payload as string; })
      .addCase(deleteItinerary.fulfilled, (state, action) => {
        state.itineraries = state.itineraries.filter((i) => i.id !== action.payload);
      })
      // Personal thunks — same state shape
      .addCase(fetchPersonalItineraries.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(fetchPersonalItineraries.fulfilled, (state, action) => { state.itineraries = action.payload; state.loading = false; })
      .addCase(fetchPersonalItineraries.rejected, (state, action) => { state.loading = false; state.error = action.payload as string; })
      .addCase(createPersonalItinerary.fulfilled, (state, action) => { state.itineraries.unshift(action.payload); })
      .addCase(generatePersonalItinerary.pending, (state) => { state.generating = true; state.error = null; })
      .addCase(generatePersonalItinerary.fulfilled, (state, action) => { state.generatedIdeas = action.payload.ideas || []; state.generating = false; })
      .addCase(generatePersonalItinerary.rejected, (state, action) => { state.generating = false; state.error = action.payload as string; })
      .addCase(deletePersonalItinerary.fulfilled, (state, action) => {
        state.itineraries = state.itineraries.filter((i) => i.id !== action.payload);
      });
  },
});

export const { clearCurrentItinerary, clearGeneratedIdeas, clearItineraries, clearError } = itinerarySlice.actions;
export default itinerarySlice.reducer;
