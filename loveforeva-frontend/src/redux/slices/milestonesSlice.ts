import { createSlice } from '@reduxjs/toolkit';

interface Milestone {
  id: string;
  title: string;
  description: string;
  date: string;
  type: 'anniversary' | 'date' | 'trip' | 'achievement' | 'other';
  photos?: string[];
  notes?: string;
  created_at: string;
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

const milestonesSlice = createSlice({
  name: 'milestones',
  initialState,
  reducers: {
    fetchMilestonesStart: (state) => {
      state.loading = true;
      state.error = null;
    },
    fetchMilestonesSuccess: (state, action: any) => {
      state.milestones = action.payload;
      state.loading = false;
    },
    fetchMilestonesFailure: (state, action: any) => {
      state.loading = false;
      state.error = action.payload;
    },
    addMilestone: (state, action: any) => {
      state.milestones.unshift(action.payload);
    },
    updateMilestone: (state, action: any) => {
      const index = state.milestones.findIndex((m) => m.id === action.payload.id);
      if (index !== -1) {
        state.milestones[index] = action.payload;
      }
    },
    deleteMilestone: (state, action: any) => {
      state.milestones = state.milestones.filter((m) => m.id !== action.payload);
    },
    setFilter: (state, action: any) => {
      state.filter = action.payload;
    },
  },
});

export const {
  fetchMilestonesStart,
  fetchMilestonesSuccess,
  fetchMilestonesFailure,
  addMilestone,
  updateMilestone,
  deleteMilestone,
  setFilter,
} = milestonesSlice.actions;

export default milestonesSlice.reducer;
