import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import apiv2 from '../../services/apiv2';

export interface Album {
  id: string;
  title: string;
  description: string | null;
  cover_image_url: string | null;
  album_type: string;
  photo_count: number;
  created_at: string;
}

export interface Photo {
  id: string;
  image_url: string;
  thumbnail_url: string | null;
  caption: string | null;
  uploaded_by_user_id: string | null;
  created_at: string;
}

interface GalleryState {
  albums: Album[];
  currentAlbum: (Album & { photos: Photo[] }) | null;
  loading: boolean;
  error: string | null;
}

const initialState: GalleryState = {
  albums: [],
  currentAlbum: null,
  loading: false,
  error: null,
};

export const fetchAlbums = createAsyncThunk(
  'gallery/fetchAlbums',
  async (groupId: string, { rejectWithValue }) => {
    try {
      const response = await apiv2.get(`/groups/${groupId}/albums`);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.detail || 'Failed to fetch albums');
    }
  }
);

export const fetchAlbum = createAsyncThunk(
  'gallery/fetchAlbum',
  async ({ groupId, albumId }: { groupId: string; albumId: string }, { rejectWithValue }) => {
    try {
      const response = await apiv2.get(`/groups/${groupId}/albums/${albumId}`);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.detail || 'Failed to fetch album');
    }
  }
);

export const createAlbum = createAsyncThunk(
  'gallery/createAlbum',
  async ({ groupId, data }: { groupId: string; data: { title: string; description?: string; album_type?: string } }, { rejectWithValue }) => {
    try {
      const response = await apiv2.post(`/groups/${groupId}/albums`, data);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.detail || 'Failed to create album');
    }
  }
);

export const addPhoto = createAsyncThunk(
  'gallery/addPhoto',
  async ({ groupId, albumId, data }: { groupId: string; albumId: string; data: { image_url: string; thumbnail_url?: string; caption?: string } }, { rejectWithValue }) => {
    try {
      const response = await apiv2.post(`/groups/${groupId}/albums/${albumId}/photos`, data);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.detail || 'Failed to add photo');
    }
  }
);

// Personal (solo) thunks
export const fetchPersonalAlbums = createAsyncThunk('gallery/fetchPersonalAlbums', async (_, { rejectWithValue }) => {
  try { return (await apiv2.get('/personal/albums')).data; }
  catch (e: any) { return rejectWithValue(e.response?.data?.detail || 'Failed'); }
});

export const fetchPersonalAlbum = createAsyncThunk('gallery/fetchPersonalAlbum', async (albumId: string, { rejectWithValue }) => {
  try { return (await apiv2.get(`/personal/albums/${albumId}`)).data; }
  catch (e: any) { return rejectWithValue(e.response?.data?.detail || 'Failed'); }
});

export const createPersonalAlbum = createAsyncThunk(
  'gallery/createPersonalAlbum',
  async (data: { title: string; description?: string }, { rejectWithValue }) => {
    try { return (await apiv2.post('/personal/albums', data)).data; }
    catch (e: any) { return rejectWithValue(e.response?.data?.detail || 'Failed'); }
  }
);

export const addPersonalPhoto = createAsyncThunk(
  'gallery/addPersonalPhoto',
  async ({ albumId, data }: { albumId: string; data: { image_url: string } }, { rejectWithValue }) => {
    try { return (await apiv2.post(`/personal/albums/${albumId}/photos`, data)).data; }
    catch (e: any) { return rejectWithValue(e.response?.data?.detail || 'Failed'); }
  }
);

export const deletePhoto = createAsyncThunk(
  'gallery/deletePhoto',
  async ({ groupId, albumId, photoId }: { groupId: string; albumId: string; photoId: string }, { rejectWithValue }) => {
    try {
      await apiv2.delete(`/groups/${groupId}/albums/${albumId}/photos/${photoId}`);
      return photoId;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.detail || 'Failed to delete photo');
    }
  }
);

const gallerySlice = createSlice({
  name: 'gallery',
  initialState,
  reducers: {
    clearCurrentAlbum: (state) => { state.currentAlbum = null; },
    clearAlbums: (state) => { state.albums = []; state.currentAlbum = null; },
    clearError: (state) => { state.error = null; },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchAlbums.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(fetchAlbums.fulfilled, (state, action) => { state.albums = action.payload; state.loading = false; })
      .addCase(fetchAlbums.rejected, (state, action) => { state.loading = false; state.error = action.payload as string; })
      .addCase(fetchAlbum.pending, (state) => { state.loading = true; })
      .addCase(fetchAlbum.fulfilled, (state, action) => { state.currentAlbum = action.payload; state.loading = false; })
      .addCase(fetchAlbum.rejected, (state, action) => { state.loading = false; state.error = action.payload as string; })
      .addCase(createAlbum.fulfilled, (state, action) => { state.albums.unshift(action.payload); })
      .addCase(addPhoto.fulfilled, (state, action) => {
        if (state.currentAlbum) {
          state.currentAlbum.photos.unshift(action.payload);
          state.currentAlbum.photo_count += 1;
        }
      })
      .addCase(deletePhoto.fulfilled, (state, action) => {
        if (state.currentAlbum) {
          state.currentAlbum.photos = state.currentAlbum.photos.filter((p) => p.id !== action.payload);
          state.currentAlbum.photo_count = Math.max(0, state.currentAlbum.photo_count - 1);
        }
      })
      // Personal thunks — same state shape
      .addCase(fetchPersonalAlbums.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(fetchPersonalAlbums.fulfilled, (state, action) => { state.albums = action.payload; state.loading = false; })
      .addCase(fetchPersonalAlbums.rejected, (state, action) => { state.loading = false; state.error = action.payload as string; })
      .addCase(fetchPersonalAlbum.pending, (state) => { state.loading = true; })
      .addCase(fetchPersonalAlbum.fulfilled, (state, action) => { state.currentAlbum = action.payload; state.loading = false; })
      .addCase(fetchPersonalAlbum.rejected, (state, action) => { state.loading = false; state.error = action.payload as string; })
      .addCase(createPersonalAlbum.fulfilled, (state, action) => { state.albums.unshift(action.payload); })
      .addCase(addPersonalPhoto.fulfilled, (state, action) => {
        if (state.currentAlbum) {
          state.currentAlbum.photos.unshift(action.payload);
          state.currentAlbum.photo_count += 1;
        }
      });
  },
});

export const { clearCurrentAlbum, clearAlbums, clearError } = gallerySlice.actions;
export default gallerySlice.reducer;
