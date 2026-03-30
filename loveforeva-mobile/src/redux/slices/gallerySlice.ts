import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { apiv2 } from '../../services/api';

export interface Album { id: string; title: string; description: string | null; cover_image_url: string | null; photo_count: number; created_at: string; }
export interface Photo { id: string; image_url: string; thumbnail_url: string | null; caption: string | null; created_at: string; }

interface State { albums: Album[]; currentAlbum: (Album & { photos: Photo[] }) | null; loading: boolean; error: string | null; }
const initialState: State = { albums: [], currentAlbum: null, loading: false, error: null };

export const fetchAlbums = createAsyncThunk('gallery/fetchAlbums', async (groupId: string, { rejectWithValue }) => {
  try { return (await apiv2.get(`/groups/${groupId}/albums`)).data; } catch (e: any) { return rejectWithValue(e.response?.data?.detail || 'Failed'); }
});
export const fetchAlbum = createAsyncThunk('gallery/fetchAlbum', async ({ groupId, albumId }: { groupId: string; albumId: string }, { rejectWithValue }) => {
  try { return (await apiv2.get(`/groups/${groupId}/albums/${albumId}`)).data; } catch (e: any) { return rejectWithValue(e.response?.data?.detail || 'Failed'); }
});
export const createAlbum = createAsyncThunk('gallery/createAlbum', async ({ groupId, data }: { groupId: string; data: any }, { rejectWithValue }) => {
  try { return (await apiv2.post(`/groups/${groupId}/albums`, data)).data; } catch (e: any) { return rejectWithValue(e.response?.data?.detail || 'Failed'); }
});
export const fetchPersonalAlbums = createAsyncThunk('gallery/fetchPersonalAlbums', async (_, { rejectWithValue }) => {
  try { return (await apiv2.get('/personal/albums')).data; } catch (e: any) { return rejectWithValue(e.response?.data?.detail || 'Failed'); }
});
export const fetchPersonalAlbum = createAsyncThunk('gallery/fetchPersonalAlbum', async (albumId: string, { rejectWithValue }) => {
  try { return (await apiv2.get(`/personal/albums/${albumId}`)).data; } catch (e: any) { return rejectWithValue(e.response?.data?.detail || 'Failed'); }
});
export const createPersonalAlbum = createAsyncThunk('gallery/createPersonalAlbum', async (data: any, { rejectWithValue }) => {
  try { return (await apiv2.post('/personal/albums', data)).data; } catch (e: any) { return rejectWithValue(e.response?.data?.detail || 'Failed'); }
});

const slice = createSlice({
  name: 'gallery', initialState,
  reducers: { clearAlbums: () => initialState, clearCurrentAlbum: (s) => { s.currentAlbum = null; } },
  extraReducers: (b) => {
    b.addCase(fetchAlbums.pending, (s) => { s.loading = true; })
      .addCase(fetchAlbums.fulfilled, (s, a) => { s.albums = a.payload; s.loading = false; })
      .addCase(fetchAlbums.rejected, (s) => { s.loading = false; })
      .addCase(fetchAlbum.fulfilled, (s, a) => { s.currentAlbum = a.payload; })
      .addCase(createAlbum.fulfilled, (s, a) => { s.albums.unshift(a.payload); })
      .addCase(fetchPersonalAlbums.pending, (s) => { s.loading = true; })
      .addCase(fetchPersonalAlbums.fulfilled, (s, a) => { s.albums = a.payload; s.loading = false; })
      .addCase(fetchPersonalAlbums.rejected, (s) => { s.loading = false; })
      .addCase(fetchPersonalAlbum.fulfilled, (s, a) => { s.currentAlbum = a.payload; })
      .addCase(createPersonalAlbum.fulfilled, (s, a) => { s.albums.unshift(a.payload); });
  },
});

export const { clearAlbums, clearCurrentAlbum } = slice.actions;
export default slice.reducer;
