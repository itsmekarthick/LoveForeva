import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { apiv2 } from '../../services/api';

export interface Gift { id: string; gift_name: string; description?: string; category: string; occasion: string; occasion_date?: string; price?: number; status: string; purchase_url?: string; created_at: string; }

interface State { gifts: Gift[]; loading: boolean; error: string | null; }
const initialState: State = { gifts: [], loading: false, error: null };

export const fetchPersonalGifts = createAsyncThunk('gifts/fetchPersonal', async (_, { rejectWithValue }) => {
  try { return (await apiv2.get('/personal/gifts')).data; } catch (e: any) { return rejectWithValue(e.response?.data?.detail || 'Failed'); }
});
export const createPersonalGift = createAsyncThunk('gifts/createPersonal', async (data: any, { rejectWithValue }) => {
  try { return (await apiv2.post('/personal/gifts', data)).data; } catch (e: any) { return rejectWithValue(e.response?.data?.detail || 'Failed'); }
});
export const deletePersonalGift = createAsyncThunk('gifts/deletePersonal', async (id: string, { rejectWithValue }) => {
  try { await apiv2.delete(`/personal/gifts/${id}`); return id; } catch (e: any) { return rejectWithValue(e.response?.data?.detail || 'Failed'); }
});

const slice = createSlice({
  name: 'gifts', initialState,
  reducers: {},
  extraReducers: (b) => {
    b.addCase(fetchPersonalGifts.pending, (s) => { s.loading = true; })
      .addCase(fetchPersonalGifts.fulfilled, (s, a) => { s.gifts = a.payload; s.loading = false; })
      .addCase(fetchPersonalGifts.rejected, (s) => { s.loading = false; })
      .addCase(createPersonalGift.fulfilled, (s, a) => { s.gifts.unshift(a.payload); })
      .addCase(deletePersonalGift.fulfilled, (s, a) => { s.gifts = s.gifts.filter(g => g.id !== a.payload); });
  },
});

export default slice.reducer;
