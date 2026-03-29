import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';
import apiv2 from '../../services/apiv2';

interface Milestone {
  id: string;
  title: string;
  description: string | null;
  milestone_type: string;
  milestone_date: string;
  location: string | null;
  photo_count: number;
  reaction_count: number;
  is_public: boolean;
  is_featured: boolean;
  created_at: string;
  updated_at: string;
}

interface MilestonesState {
  milestones: Milestone[];
  loading: boolean;
  error: string | null;
  filter: string;
}

const initialState: MilestonesState = {
  milestones: [],
  loading: false,
  error: null,
  filter: '',
};

export const fetchMilestones = createAsyncThunk(
  'milestones/fetch',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get('/timeline/milestones');
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.detail || 'Failed to fetch milestones');
    }
  }
);

export const createMilestone = createAsyncThunk(
  'milestones/create',
  async (
    data: { title: string; description?: string; milestone_type: string; milestone_date: string; location?: string },
    { rejectWithValue }
  ) => {
    try {
      const response = await api.post('/timeline/milestones', data);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.detail || 'Failed to create milestone');
    }
  }
);

export const updateMilestone = createAsyncThunk(
  'milestones/update',
  async (
    { id, data }: { id: string; data: { title?: string; description?: string; location?: string } },
    { rejectWithValue }
  ) => {
    try {
      const response = await api.put(`/timeline/milestones/${id}`, data);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.detail || 'Failed to update milestone');
    }
  }
);

export const deleteMilestone = createAsyncThunk(
  'milestones/delete',
  async (id: string, { rejectWithValue }) => {
    try {
      await api.delete(`/timeline/milestones/${id}`);
      return id;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.detail || 'Failed to delete milestone');
    }
  }
);

// Personal (solo) thunks — V2 API, no couple required
export const fetchPersonalMilestones = createAsyncThunk('milestones/fetchPersonal', async (_, { rejectWithValue }) => {
  try { return (await apiv2.get('/personal/milestones')).data; }
  catch (e: any) { return rejectWithValue(e.response?.data?.detail || 'Failed'); }
});

export const createPersonalMilestone = createAsyncThunk('milestones/createPersonal', async (data: any, { rejectWithValue }) => {
  try { return (await apiv2.post('/personal/milestones', data)).data; }
  catch (e: any) { return rejectWithValue(e.response?.data?.detail || 'Failed'); }
});

export const deletePersonalMilestone = createAsyncThunk('milestones/deletePersonal', async (id: string, { rejectWithValue }) => {
  try { await apiv2.delete(`/personal/milestones/${id}`); return id; }
  catch (e: any) { return rejectWithValue(e.response?.data?.detail || 'Failed'); }
});

const milestonesSlice = createSlice({
  name: 'milestones',
  initialState,
  reducers: {
    setFilter: (state, action) => {
      state.filter = action.payload;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchMilestones.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchMilestones.fulfilled, (state, action) => {
        state.milestones = action.payload;
        state.loading = false;
      })
      .addCase(fetchMilestones.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(createMilestone.fulfilled, (state, action) => {
        state.milestones.unshift(action.payload);
      })
      .addCase(updateMilestone.fulfilled, (state, action) => {
        const index = state.milestones.findIndex((m) => m.id === action.payload.id);
        if (index !== -1) {
          state.milestones[index] = action.payload;
        }
      })
      .addCase(deleteMilestone.fulfilled, (state, action) => {
        state.milestones = state.milestones.filter((m) => m.id !== action.payload);
      })
      // Personal thunks
      .addCase(fetchPersonalMilestones.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(fetchPersonalMilestones.fulfilled, (state, action) => { state.milestones = action.payload; state.loading = false; })
      .addCase(fetchPersonalMilestones.rejected, (state, action) => { state.loading = false; state.error = action.payload as string; })
      .addCase(createPersonalMilestone.fulfilled, (state, action) => { state.milestones.unshift(action.payload); })
      .addCase(deletePersonalMilestone.fulfilled, (state, action) => {
        state.milestones = state.milestones.filter((m) => m.id !== action.payload);
      });
  },
});

export const { setFilter, clearError } = milestonesSlice.actions;

export default milestonesSlice.reducer;
