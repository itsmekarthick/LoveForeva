import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { apiv2 } from '../../services/api';

export interface Post {
  id: string;
  author: { id: string; first_name: string; last_name: string; avatar_url: string | null };
  caption: string | null;
  media: { url: string; type: string; thumbnail_url?: string }[];
  location: string | null;
  likes_count: number;
  comments_count: number;
  is_liked?: boolean;
  tags: string[];
  created_at: string;
}

export interface Comment {
  id: string;
  author: { id: string; first_name: string; last_name: string; avatar_url: string | null };
  content: string;
  created_at: string;
}

interface FeedState {
  posts: Post[];
  currentPost: Post | null;
  comments: Comment[];
  nextCursor: string | null;
  hasMore: boolean;
  loading: boolean;
  commentsLoading: boolean;
  error: string | null;
}

const initialState: FeedState = {
  posts: [], currentPost: null, comments: [], nextCursor: null,
  hasMore: true, loading: false, commentsLoading: false, error: null,
};

export const fetchPublicFeed = createAsyncThunk('feed/fetchPublic', async (cursor: string | null, { rejectWithValue }) => {
  try {
    const params = cursor ? `?before=${cursor}` : '';
    const r = await apiv2.get(`/feed/public${params}`);
    return { ...r.data, _isLoadMore: !!cursor };
  } catch (e: any) { return rejectWithValue(e.response?.data?.detail || 'Failed'); }
});

export const fetchExploreFeed = createAsyncThunk('feed/fetchExplore', async (_, { rejectWithValue }) => {
  try { return (await apiv2.get('/feed/explore')).data; }
  catch (e: any) { return rejectWithValue(e.response?.data?.detail || 'Failed'); }
});

export const createPost = createAsyncThunk('feed/createPost', async (data: any, { rejectWithValue }) => {
  try { return (await apiv2.post('/posts', data)).data; }
  catch (e: any) { return rejectWithValue(e.response?.data?.detail || 'Failed'); }
});

export const fetchPost = createAsyncThunk('feed/fetchPost', async (postId: string, { rejectWithValue }) => {
  try { return (await apiv2.get(`/posts/${postId}`)).data; }
  catch (e: any) { return rejectWithValue(e.response?.data?.detail || 'Failed'); }
});

export const toggleLike = createAsyncThunk('feed/toggleLike', async (postId: string, { rejectWithValue }) => {
  try { return { postId, ...(await apiv2.post(`/posts/${postId}/like`)).data }; }
  catch (e: any) { return rejectWithValue(e.response?.data?.detail || 'Failed'); }
});

export const deletePost = createAsyncThunk('feed/deletePost', async (postId: string, { rejectWithValue }) => {
  try { await apiv2.delete(`/posts/${postId}`); return postId; }
  catch (e: any) { return rejectWithValue(e.response?.data?.detail || 'Failed'); }
});

export const fetchComments = createAsyncThunk('feed/fetchComments', async (postId: string, { rejectWithValue }) => {
  try { return (await apiv2.get(`/posts/${postId}/comments`)).data; }
  catch (e: any) { return rejectWithValue(e.response?.data?.detail || 'Failed'); }
});

export const addComment = createAsyncThunk('feed/addComment', async ({ postId, content }: { postId: string; content: string }, { rejectWithValue }) => {
  try { return (await apiv2.post(`/posts/${postId}/comments`, { content })).data; }
  catch (e: any) { return rejectWithValue(e.response?.data?.detail || 'Failed'); }
});

const feedSlice = createSlice({
  name: 'feed',
  initialState,
  reducers: {
    clearFeed: (state) => { state.posts = []; state.nextCursor = null; state.hasMore = true; },
    clearCurrentPost: (state) => { state.currentPost = null; state.comments = []; },
  },
  extraReducers: (b) => {
    b.addCase(fetchPublicFeed.pending, (s) => { s.loading = true; })
      .addCase(fetchPublicFeed.fulfilled, (s, a) => {
        const p = a.payload.posts || [];
        s.posts = a.payload._isLoadMore ? [...s.posts, ...p] : p;
        s.nextCursor = a.payload.next_cursor; s.hasMore = a.payload.has_more; s.loading = false;
      })
      .addCase(fetchPublicFeed.rejected, (s, a) => { s.loading = false; s.error = a.payload as string; })
      .addCase(fetchExploreFeed.pending, (s) => { s.loading = true; })
      .addCase(fetchExploreFeed.fulfilled, (s, a) => { s.posts = a.payload.posts || []; s.loading = false; })
      .addCase(fetchExploreFeed.rejected, (s) => { s.loading = false; })
      .addCase(createPost.fulfilled, () => {})
      .addCase(deletePost.fulfilled, (s, a) => { s.posts = s.posts.filter(p => p.id !== a.payload); })
      .addCase(fetchPost.fulfilled, (s, a) => { s.currentPost = a.payload; })
      .addCase(toggleLike.fulfilled, (s, a) => {
        const { postId, liked, likes_count } = a.payload;
        const p = s.posts.find(x => x.id === postId);
        if (p) { p.is_liked = liked; p.likes_count = likes_count; }
        if (s.currentPost && s.currentPost.id === postId) { s.currentPost.is_liked = liked; s.currentPost.likes_count = likes_count; }
      })
      .addCase(fetchComments.pending, (s) => { s.commentsLoading = true; })
      .addCase(fetchComments.fulfilled, (s, a) => { s.comments = a.payload; s.commentsLoading = false; })
      .addCase(addComment.fulfilled, (s) => {
        if (s.currentPost) { s.currentPost.comments_count += 1; }
      });
  },
});

export const { clearFeed, clearCurrentPost } = feedSlice.actions;
export default feedSlice.reducer;
