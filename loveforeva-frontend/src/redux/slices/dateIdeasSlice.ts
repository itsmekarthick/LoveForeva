import { createSlice } from '@reduxjs/toolkit';

interface DateIdea {
  id: string;
  title: string;
  description: string;
  category: string;
  budget: 'low' | 'medium' | 'high';
  duration: string;
  location?: string;
  saved: boolean;
}

interface DateIdeasState {
  ideas: DateIdea[];
  loading: boolean;
  error: string | null;
  filterBudget: string;
  filterCategory: string;
}

const initialState: DateIdeasState = {
  ideas: [],
  loading: false,
  error: null,
  filterBudget: 'all',
  filterCategory: 'all',
};

const dateIdeasSlice = createSlice({
  name: 'dateIdeas',
  initialState,
  reducers: {
    fetchIdeasStart: (state) => {
      state.loading = true;
      state.error = null;
    },
    fetchIdeasSuccess: (state, action: any) => {
      state.ideas = action.payload;
      state.loading = false;
    },
    fetchIdeasFailure: (state, action: any) => {
      state.loading = false;
      state.error = action.payload;
    },
    toggleSaveIdea: (state, action: any) => {
      const idea = state.ideas.find((i) => i.id === action.payload);
      if (idea) {
        idea.saved = !idea.saved;
      }
    },
    setFilterBudget: (state, action: any) => {
      state.filterBudget = action.payload;
    },
    setFilterCategory: (state, action: any) => {
      state.filterCategory = action.payload;
    },
    generateNewIdeas: (state, action: any) => {
      state.ideas = [...state.ideas, ...action.payload];
    },
  },
});

export const {
  fetchIdeasStart,
  fetchIdeasSuccess,
  fetchIdeasFailure,
  toggleSaveIdea,
  setFilterBudget,
  setFilterCategory,
  generateNewIdeas,
} = dateIdeasSlice.actions;

export default dateIdeasSlice.reducer;
