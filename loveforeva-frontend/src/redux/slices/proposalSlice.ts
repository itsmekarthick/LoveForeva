import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

interface ChecklistItem {
  id: string;
  title: string;
  completed: boolean;
  category: string;
  importance: string;
}

interface Proposal {
  id: string;
  title: string;
  planning_stage: string;
  completion_percentage: number;
  she_said_yes: boolean | null;
  planned_proposal_date: string | null;
  budget: number | null;
  created_at: string;
}

interface ProposalState {
  proposal: Proposal | null;
  checklist: ChecklistItem[];
  loading: boolean;
  error: string | null;
}

const initialState: ProposalState = {
  proposal: null,
  checklist: [],
  loading: false,
  error: null,
};

export const fetchProposal = createAsyncThunk(
  'proposal/fetch',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get('/proposals');
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.detail || 'Failed to fetch proposal');
    }
  }
);

export const fetchProposalChecklist = createAsyncThunk(
  'proposal/fetchChecklist',
  async (proposalId: string, { rejectWithValue }) => {
    try {
      const response = await api.get(`/proposals/checklist/${proposalId}`);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.detail || 'Failed to fetch checklist');
    }
  }
);

export const createProposal = createAsyncThunk(
  'proposal/create',
  async (
    data: { title?: string; vision?: string; proposal_type?: string; location_preference?: string; budget?: number; planned_proposal_date?: string },
    { rejectWithValue }
  ) => {
    try {
      const response = await api.post('/proposals', data);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.detail || 'Failed to create proposal');
    }
  }
);

export const addChecklistItem = createAsyncThunk(
  'proposal/addChecklistItem',
  async (
    { proposalId, item }: { proposalId: string; item: { title: string; category?: string; importance?: string } },
    { rejectWithValue }
  ) => {
    try {
      const response = await api.post(`/proposals/${proposalId}/checklist`, item);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.detail || 'Failed to add checklist item');
    }
  }
);

export const toggleChecklistItem = createAsyncThunk(
  'proposal/toggleChecklistItem',
  async (
    { proposalId, itemId }: { proposalId: string; itemId: string },
    { rejectWithValue }
  ) => {
    try {
      const response = await api.patch(`/proposals/${proposalId}/checklist/${itemId}`);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.detail || 'Failed to update checklist item');
    }
  }
);

export const deleteChecklistItem = createAsyncThunk(
  'proposal/deleteChecklistItem',
  async (
    { proposalId, itemId }: { proposalId: string; itemId: string },
    { rejectWithValue }
  ) => {
    try {
      await api.delete(`/proposals/${proposalId}/checklist/${itemId}`);
      return itemId;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.detail || 'Failed to delete checklist item');
    }
  }
);

const proposalSlice = createSlice({
  name: 'proposal',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchProposal.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchProposal.fulfilled, (state, action) => {
        state.proposal = action.payload;
        state.loading = false;
      })
      .addCase(fetchProposal.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(fetchProposalChecklist.fulfilled, (state, action) => {
        state.checklist = action.payload;
      })
      .addCase(createProposal.fulfilled, (state, action) => {
        state.proposal = action.payload;
        state.loading = false;
      })
      .addCase(addChecklistItem.fulfilled, (state, action) => {
        state.checklist = action.payload.checklist_items || state.checklist;
        if (state.proposal) {
          state.proposal.completion_percentage = action.payload.completion_percentage;
        }
      })
      .addCase(toggleChecklistItem.fulfilled, (state, action) => {
        state.checklist = action.payload.checklist_items || state.checklist;
        if (state.proposal) {
          state.proposal.completion_percentage = action.payload.completion_percentage;
        }
      })
      .addCase(deleteChecklistItem.fulfilled, (state, action) => {
        state.checklist = state.checklist.filter((item) => item.id !== action.payload);
        if (state.proposal && state.checklist.length > 0) {
          const completed = state.checklist.filter((i) => i.completed).length;
          state.proposal.completion_percentage = Math.round((completed / state.checklist.length) * 100);
        }
      });
  },
});

export const { clearError } = proposalSlice.actions;

export default proposalSlice.reducer;
