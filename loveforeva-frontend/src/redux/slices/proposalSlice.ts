import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface ChecklistItem {
  id: string;
  title: string;
  completed: boolean;
  category: string;
}

interface ProposalState {
  budget: number;
  completionPercentage: number;
  checklistItems: ChecklistItem[];
  loading: boolean;
  error: string | null;
  startDate?: string;
  targetDate?: string;
}

const initialState: ProposalState = {
  budget: 5000,
  completionPercentage: 0,
  checklistItems: [],
  loading: false,
  error: null,
};

const proposalSlice = createSlice({
  name: 'proposal',
  initialState,
  reducers: {
    fetchProposalStart: (state) => {
      state.loading = true;
      state.error = null;
    },
    fetchProposalSuccess: (state, action: PayloadAction<ProposalState>) => {
      state.checklistItems = action.payload.checklistItems;
      state.budget = action.payload.budget;
      state.completionPercentage = action.payload.completionPercentage;
      state.startDate = action.payload.startDate;
      state.targetDate = action.payload.targetDate;
      state.loading = false;
    },
    fetchProposalFailure: (state, action: PayloadAction<string>) => {
      state.loading = false;
      state.error = action.payload;
    },
    addChecklistItem: (state, action: PayloadAction<ChecklistItem>) => {
      state.checklistItems.push(action.payload);
      updateCompletionPercentage(state);
    },
    toggleChecklistItem: (state, action: PayloadAction<string>) => {
      const item = state.checklistItems.find((i) => i.id === action.payload);
      if (item) {
        item.completed = !item.completed;
      }
      updateCompletionPercentage(state);
    },
    deleteChecklistItem: (state, action: PayloadAction<string>) => {
      state.checklistItems = state.checklistItems.filter((i) => i.id !== action.payload);
      updateCompletionPercentage(state);
    },
    setBudget: (state, action: PayloadAction<number>) => {
      state.budget = action.payload;
    },
    setProposalDates: (state, action: PayloadAction<{ startDate: string; targetDate: string }>) => {
      state.startDate = action.payload.startDate;
      state.targetDate = action.payload.targetDate;
    },
  },
});

const updateCompletionPercentage = (state: ProposalState) => {
  if (state.checklistItems.length === 0) {
    state.completionPercentage = 0;
  } else {
    const completed = state.checklistItems.filter((i) => i.completed).length;
    state.completionPercentage = Math.round((completed / state.checklistItems.length) * 100);
  }
};

export const {
  fetchProposalStart,
  fetchProposalSuccess,
  fetchProposalFailure,
  addChecklistItem,
  toggleChecklistItem,
  deleteChecklistItem,
  setBudget,
  setProposalDates,
} = proposalSlice.actions;

export default proposalSlice.reducer;
