import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface Gift {
  id: string;
  name: string;
  description: string;
  price: number;
  status: 'wishlist' | 'purchased' | 'delivered';
  occasion?: string;
  recipient?: string;
  link?: string;
  notes?: string;
}

interface GiftsState {
  gifts: Gift[];
  loading: boolean;
  error: string | null;
  filterStatus: string;
}

const initialState: GiftsState = {
  gifts: [],
  loading: false,
  error: null,
  filterStatus: 'all',
};

const giftsSlice = createSlice({
  name: 'gifts',
  initialState,
  reducers: {
    fetchGiftsStart: (state) => {
      state.loading = true;
      state.error = null;
    },
    fetchGiftsSuccess: (state, action: PayloadAction<Gift[]>) => {
      state.gifts = action.payload;
      state.loading = false;
    },
    fetchGiftsFailure: (state, action: PayloadAction<string>) => {
      state.loading = false;
      state.error = action.payload;
    },
    addGift: (state, action: PayloadAction<Gift>) => {
      state.gifts.unshift(action.payload);
    },
    updateGift: (state, action: PayloadAction<Gift>) => {
      const index = state.gifts.findIndex((g) => g.id === action.payload.id);
      if (index !== -1) {
        state.gifts[index] = action.payload;
      }
    },
    deleteGift: (state, action: PayloadAction<string>) => {
      state.gifts = state.gifts.filter((g) => g.id !== action.payload);
    },
    setFilterStatus: (state, action: PayloadAction<string>) => {
      state.filterStatus = action.payload;
    },
  },
});

export const {
  fetchGiftsStart,
  fetchGiftsSuccess,
  fetchGiftsFailure,
  addGift,
  updateGift,
  deleteGift,
  setFilterStatus,
} = giftsSlice.actions;

export default giftsSlice.reducer;
