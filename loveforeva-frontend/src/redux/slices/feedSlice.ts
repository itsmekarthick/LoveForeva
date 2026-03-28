import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import apiv2 from '../../services/apiv2';

export interface PostAuthor {
  id: string;
  first_name: string;
  last_name: string;
  avatar_url: string | null;
}

export interface Post {
  id: string;
  author: PostAuthor;
  caption: string | null;
  media: { url: string; type: string; thumbnail_url?: string }[];
  location: string | null;
  visibility: string;
  likes_count: number;
  comments_count: number;
  is_liked?: boolean;
  tags: string[];
  created_at: string;
}

export interface Comment {
  id: string;
  author: PostAuthor;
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
  posts: [],
  currentPost: null,
  comments: [],
  nextCursor: null,
  hasMore: true,
  loading: false,
  commentsLoading: false,
  error: null,
};

export const fetchPublicFeed = createAsyncThunk(
  'feed/fetchPublic',
  async (cursor: string | null, { rejectWithValue }) => {
    try {
      const params = cursor ? `?before=${cursor}` : '';
      const response = await apiv2.get(`/feed/public${params}`);
      return { ...response.data, _isLoadMore: !!cursor };
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.detail || 'Failed to fetch feed');
    }
  }
);

export const fetchExploreFeed = createAsyncThunk('feed/fetchExplore', async (_, { rejectWithValue }) => {
  try {
    const response = await apiv2.get('/feed/explore');
    return response.data;
  } catch (error: any) {
    return rejectWithValue(error.response?.data?.detail || 'Failed to fetch explore feed');
  }
});

export const fetchGroupFeed = createAsyncThunk(
  'feed/fetchGroup',
  async ({ groupId, cursor }: { groupId: string; cursor?: string | null }, { rejectWithValue }) => {
    try {
      const params = cursor ? `?before=${cursor}` : '';
      const response = await apiv2.get(`/feed/groups/${groupId}${params}`);
      return { ...response.data, _isLoadMore: !!cursor };
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.detail || 'Failed to fetch group feed');
    }
  }
);

export const createPost = createAsyncThunk(
  'feed/createPost',
  async (data: { caption?: string; media?: any[]; group_id?: string; visibility?: string; location?: string; tags?: string[] }, { rejectWithValue }) => {
    try {
      const response = await apiv2.post('/posts', data);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.detail || 'Failed to create post');
    }
  }
);

export const deletePost = createAsyncThunk('feed/deletePost', async (postId: string, { rejectWithValue }) => {
  try {
    await apiv2.delete(`/posts/${postId}`);
    return postId;
  } catch (error: any) {
    return rejectWithValue(error.response?.data?.detail || 'Failed to delete post');
  }
});

export const fetchPost = createAsyncThunk('feed/fetchPost', async (postId: string, { rejectWithValue }) => {
  try {
    const response = await apiv2.get(`/posts/${postId}`);
    return response.data;
  } catch (error: any) {
    return rejectWithValue(error.response?.data?.detail || 'Failed to fetch post');
  }
});

export const toggleLike = createAsyncThunk('feed/toggleLike', async (postId: string, { rejectWithValue }) => {
  try {
    const response = await apiv2.post(`/posts/${postId}/like`);
    return { postId, ...response.data };
  } catch (error: any) {
    return rejectWithValue(error.response?.data?.detail || 'Failed to toggle like');
  }
});

export const fetchComments = createAsyncThunk('feed/fetchComments', async (postId: string, { rejectWithValue }) => {
  try {
    const response = await apiv2.get(`/posts/${postId}/comments`);
    return response.data;
  } catch (error: any) {
    return rejectWithValue(error.response?.data?.detail || 'Failed to fetch comments');
  }
});

export const addComment = createAsyncThunk(
  'feed/addComment',
  async ({ postId, content }: { postId: string; content: string }, { rejectWithValue }) => {
    try {
      const response = await apiv2.post(`/posts/${postId}/comments`, { content });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.detail || 'Failed to add comment');
    }
  }
);

const feedSlice = createSlice({
  name: 'feed',
  initialState,
  reducers: {
    clearFeed: (state) => {
      state.posts = [];
      state.nextCursor = null;
      state.hasMore = true;
    },
    clearCurrentPost: (state) => {
      state.currentPost = null;
      state.comments = [];
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Public feed
      .addCase(fetchPublicFeed.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(fetchPublicFeed.fulfilled, (state, action) => {
        const newPosts = action.payload.posts || [];
        state.posts = action.payload._isLoadMore ? [...state.posts, ...newPosts] : newPosts;
        state.nextCursor = action.payload.next_cursor;
        state.hasMore = action.payload.has_more;
        state.loading = false;
      })
      .addCase(fetchPublicFeed.rejected, (state, action) => { state.loading = false; state.error = action.payload as string; })
      // Explore
      .addCase(fetchExploreFeed.pending, (state) => { state.loading = true; })
      .addCase(fetchExploreFeed.fulfilled, (state, action) => {
        state.posts = action.payload.posts || [];
        state.loading = false;
      })
      .addCase(fetchExploreFeed.rejected, (state, action) => { state.loading = false; state.error = action.payload as string; })
      // Group feed
      .addCase(fetchGroupFeed.fulfilled, (state, action) => {
        const newPosts = action.payload.posts || [];
        state.posts = action.payload._isLoadMore ? [...state.posts, ...newPosts] : newPosts;
        state.nextCursor = action.payload.next_cursor;
        state.hasMore = action.payload.has_more;
        state.loading = false;
      })
      // Create post — don't add to feed (incomplete data from API), feed will reload on navigate
      .addCase(createPost.fulfilled, () => {})
      // Delete post
      .addCase(deletePost.fulfilled, (state, action) => {
        state.posts = state.posts.filter((p) => p.id !== action.payload);
        if (state.currentPost?.id === action.payload) state.currentPost = null;
      })
      // Fetch single post
      .addCase(fetchPost.fulfilled, (state, action) => { state.currentPost = action.payload; })
      // Like toggle
      .addCase(toggleLike.fulfilled, (state, action) => {
        const { postId, liked, likes_count } = action.payload;
        const post = state.posts.find((p) => p.id === postId);
        if (post) {
          post.is_liked = liked;
          post.likes_count = likes_count;
        }
        if (state.currentPost?.id === postId) {
          state.currentPost.is_liked = liked;
          state.currentPost.likes_count = likes_count;
        }
      })
      // Comments
      .addCase(fetchComments.pending, (state) => { state.commentsLoading = true; })
      .addCase(fetchComments.fulfilled, (state, action) => { state.comments = action.payload; state.commentsLoading = false; })
      .addCase(fetchComments.rejected, (state) => { state.commentsLoading = false; })
      // Add comment — just increment count, then refetch comments for full data
      .addCase(addComment.fulfilled, (state, action) => {
        const post = state.posts.find((p) => p.id === action.meta.arg.postId);
        if (post) post.comments_count += 1;
        if (state.currentPost?.id === action.meta.arg.postId) state.currentPost.comments_count += 1;
      });
  },
});

export const { clearFeed, clearCurrentPost, clearError } = feedSlice.actions;
export default feedSlice.reducer;
