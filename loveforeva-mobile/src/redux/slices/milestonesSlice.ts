import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { apiv2 } from '../../services/api';

export interface Milestone { id: string; title: string; description: string | null; milestone_type: string; milestone_date: string; location: string | null; created_at: string; }

interface State { milestones: Milestone[]; loading: boolean; error: string | null; }
const initialState: State = { milestones: [], loading: false, error: null };

export const fetchPersonalMilestones = createAsyncThunk('milestones/fetchPersonal', async (_, { rejectWithValue }) => {
  try { return (await apiv2.get('/personal/milestones')).data; } catch (e: any) { return rejectWithValue(e.response?.data?.detail || 'Failed'); }
});
export const createPersonalMilestone = createAsyncThunk('milestones/createPersonal', async (data: any, { rejectWithValue }) => {
  try { return (await apiv2.post('/personal/milestones', data)).data; } catch (e: any) { return rejectWithValue(e.response?.data?.detail || 'Failed'); }
});
export const deletePersonalMilestone = createAsyncThunk('milestones/deletePersonal', async (id: string, { rejectWithValue }) => {
  try { await apiv2.delete(`/personal/milestones/${id}`); return id; } catch (e: any) { return rejectWithValue(e.response?.data?.detail || 'Failed'); }
});

const slice = createSlice({
  name: 'milestones', initialState,
  reducers: {},
  extraReducers: (b) => {
    b.addCase(fetchPersonalMilestones.pending, (s) => { s.loading = true; })
      .addCase(fetchPersonalMilestones.fulfilled, (s, a) => { s.milestones = a.payload; s.loading = false; })
      .addCase(fetchPersonalMilestones.rejected, (s) => { s.loading = false; })
      .addCase(createPersonalMilestone.fulfilled, (s, a) => { s.milestones.unshift(a.payload); })
      .addCase(deletePersonalMilestone.fulfilled, (s, a) => { s.milestones = s.milestones.filter(m => m.id !== a.payload); });
  },
});

export default slice.reducer;
