import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { apiv2 } from '../../services/api';

export interface Itinerary { id: string; title: string; description: string | null; category: string; itinerary_type: string; estimated_cost: number | null; location: string | null; status: string; is_ai_generated: boolean; tags?: string[]; what_to_bring?: string[]; tips?: string; days?: { id: string; day_number: number; title: string | null; activities: { id: string; step_number: number; time: string | null; activity: string; description: string | null; location: string | null; estimated_cost: number | null; duration_minutes: number | null }[] }[]; created_at: string; }

interface State { itineraries: Itinerary[]; currentItinerary: Itinerary | null; generatedIdeas: any[]; loading: boolean; generating: boolean; error: string | null; }
const initialState: State = { itineraries: [], currentItinerary: null, generatedIdeas: [], loading: false, generating: false, error: null };

export const fetchItineraries = createAsyncThunk('itinerary/fetchAll', async (groupId: string, { rejectWithValue }) => {
  try { return (await apiv2.get(`/groups/${groupId}/itineraries`)).data; } catch (e: any) { return rejectWithValue(e.response?.data?.detail || 'Failed'); }
});
export const createItinerary = createAsyncThunk('itinerary/create', async ({ groupId, data }: { groupId: string; data: any }, { rejectWithValue }) => {
  try { return (await apiv2.post(`/groups/${groupId}/itineraries`, data)).data; } catch (e: any) { return rejectWithValue(e.response?.data?.detail || 'Failed'); }
});
export const generateItinerary = createAsyncThunk('itinerary/generate', async ({ groupId, params }: { groupId: string; params: any }, { rejectWithValue }) => {
  try { return (await apiv2.post(`/groups/${groupId}/itineraries/generate`, params)).data; } catch (e: any) { return rejectWithValue(e.response?.data?.detail || 'Failed'); }
});
export const fetchPersonalItineraries = createAsyncThunk('itinerary/fetchPersonal', async (_, { rejectWithValue }) => {
  try { return (await apiv2.get('/personal/itineraries')).data; } catch (e: any) { return rejectWithValue(e.response?.data?.detail || 'Failed'); }
});
export const createPersonalItinerary = createAsyncThunk('itinerary/createPersonal', async (data: any, { rejectWithValue }) => {
  try { return (await apiv2.post('/personal/itineraries', data)).data; } catch (e: any) { return rejectWithValue(e.response?.data?.detail || 'Failed'); }
});
export const generatePersonalItinerary = createAsyncThunk('itinerary/generatePersonal', async (params: any, { rejectWithValue }) => {
  try { return (await apiv2.post('/personal/itineraries/generate', params)).data; } catch (e: any) { return rejectWithValue(e.response?.data?.detail || 'Failed'); }
});

const slice = createSlice({
  name: 'itinerary', initialState,
  reducers: { clearItineraries: () => initialState, clearGeneratedIdeas: (s) => { s.generatedIdeas = []; } },
  extraReducers: (b) => {
    b.addCase(fetchItineraries.pending, (s) => { s.loading = true; })
      .addCase(fetchItineraries.fulfilled, (s, a) => { s.itineraries = a.payload; s.loading = false; })
      .addCase(fetchItineraries.rejected, (s) => { s.loading = false; })
      .addCase(createItinerary.fulfilled, (s, a) => { s.itineraries.unshift(a.payload); })
      .addCase(generateItinerary.pending, (s) => { s.generating = true; })
      .addCase(generateItinerary.fulfilled, (s, a) => { s.generatedIdeas = a.payload.ideas || []; s.generating = false; })
      .addCase(generateItinerary.rejected, (s) => { s.generating = false; })
      .addCase(fetchPersonalItineraries.pending, (s) => { s.loading = true; })
      .addCase(fetchPersonalItineraries.fulfilled, (s, a) => { s.itineraries = a.payload; s.loading = false; })
      .addCase(fetchPersonalItineraries.rejected, (s) => { s.loading = false; })
      .addCase(createPersonalItinerary.fulfilled, (s, a) => { s.itineraries.unshift(a.payload); })
      .addCase(generatePersonalItinerary.pending, (s) => { s.generating = true; })
      .addCase(generatePersonalItinerary.fulfilled, (s, a) => { s.generatedIdeas = a.payload.ideas || []; s.generating = false; })
      .addCase(generatePersonalItinerary.rejected, (s) => { s.generating = false; });
  },
});

export const { clearItineraries, clearGeneratedIdeas } = slice.actions;
export default slice.reducer;
