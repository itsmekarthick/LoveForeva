import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import apiv2 from '../../services/apiv2';

export interface FriendUser {
  id: string;
  first_name: string;
  last_name: string;
  username: string | null;
  email: string;
  avatar_url: string | null;
}

export interface Friend {
  id: string;
  friend: FriendUser;
  created_at: string;
}

export interface FriendRequest {
  id: string;
  from?: FriendUser;
  to?: FriendUser;
  created_at: string;
}

export interface UserSearchResult {
  id: string;
  first_name: string;
  last_name: string;
  username: string | null;
  avatar_url: string | null;
  friendship_status: string | null;
  friendship_id: string | null;
}

interface FriendsState {
  friends: Friend[];
  pendingRequests: FriendRequest[];
  sentRequests: FriendRequest[];
  searchResults: UserSearchResult[];
  loading: boolean;
  searchLoading: boolean;
  error: string | null;
}

const initialState: FriendsState = {
  friends: [],
  pendingRequests: [],
  sentRequests: [],
  searchResults: [],
  loading: false,
  searchLoading: false,
  error: null,
};

export const fetchFriends = createAsyncThunk('friends/fetchAll', async (_, { rejectWithValue }) => {
  try { return (await apiv2.get('/friends')).data; }
  catch (e: any) { return rejectWithValue(e.response?.data?.detail || 'Failed'); }
});

export const fetchPendingRequests = createAsyncThunk('friends/fetchPending', async (_, { rejectWithValue }) => {
  try { return (await apiv2.get('/friends/requests')).data; }
  catch (e: any) { return rejectWithValue(e.response?.data?.detail || 'Failed'); }
});

export const fetchSentRequests = createAsyncThunk('friends/fetchSent', async (_, { rejectWithValue }) => {
  try { return (await apiv2.get('/friends/requests/sent')).data; }
  catch (e: any) { return rejectWithValue(e.response?.data?.detail || 'Failed'); }
});

export const sendFriendRequest = createAsyncThunk('friends/sendRequest', async (userId: string, { rejectWithValue }) => {
  try { return (await apiv2.post('/friends/requests', { user_id: userId })).data; }
  catch (e: any) { return rejectWithValue(e.response?.data?.detail || 'Failed'); }
});

export const acceptRequest = createAsyncThunk('friends/accept', async (friendshipId: string, { rejectWithValue }) => {
  try { return (await apiv2.post(`/friends/requests/${friendshipId}/accept`)).data; }
  catch (e: any) { return rejectWithValue(e.response?.data?.detail || 'Failed'); }
});

export const declineRequest = createAsyncThunk('friends/decline', async (friendshipId: string, { rejectWithValue }) => {
  try { return (await apiv2.post(`/friends/requests/${friendshipId}/decline`)).data; }
  catch (e: any) { return rejectWithValue(e.response?.data?.detail || 'Failed'); }
});

export const unfriend = createAsyncThunk('friends/unfriend', async (friendshipId: string, { rejectWithValue }) => {
  try { await apiv2.delete(`/friends/${friendshipId}`); return friendshipId; }
  catch (e: any) { return rejectWithValue(e.response?.data?.detail || 'Failed'); }
});

export const searchUsers = createAsyncThunk('friends/search', async (query: string, { rejectWithValue }) => {
  try { return (await apiv2.get(`/friends/search?q=${encodeURIComponent(query)}`)).data; }
  catch (e: any) { return rejectWithValue(e.response?.data?.detail || 'Failed'); }
});

const friendsSlice = createSlice({
  name: 'friends',
  initialState,
  reducers: {
    clearSearch: (state) => { state.searchResults = []; },
    clearError: (state) => { state.error = null; },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchFriends.pending, (state) => { state.loading = true; })
      .addCase(fetchFriends.fulfilled, (state, action) => { state.friends = action.payload; state.loading = false; })
      .addCase(fetchFriends.rejected, (state, action) => { state.loading = false; state.error = action.payload as string; })
      .addCase(fetchPendingRequests.fulfilled, (state, action) => { state.pendingRequests = action.payload; })
      .addCase(fetchSentRequests.fulfilled, (state, action) => { state.sentRequests = action.payload; })
      .addCase(sendFriendRequest.fulfilled, (state, action) => {
        // Update search result status
        const result = state.searchResults.find((u) => u.friendship_id === null);
        if (result) {
          result.friendship_status = action.payload.status === 'accepted' ? 'accepted' : 'pending_sent';
          result.friendship_id = action.payload.id;
        }
      })
      .addCase(acceptRequest.fulfilled, (state, action) => {
        state.pendingRequests = state.pendingRequests.filter((r) => r.id !== action.payload.id);
      })
      .addCase(declineRequest.fulfilled, (state, action) => {
        state.pendingRequests = state.pendingRequests.filter((r) => r.id !== action.payload.id);
        state.sentRequests = state.sentRequests.filter((r) => r.id !== action.payload.id);
      })
      .addCase(unfriend.fulfilled, (state, action) => {
        state.friends = state.friends.filter((f) => f.id !== action.payload);
      })
      .addCase(searchUsers.pending, (state) => { state.searchLoading = true; })
      .addCase(searchUsers.fulfilled, (state, action) => { state.searchResults = action.payload; state.searchLoading = false; })
      .addCase(searchUsers.rejected, (state) => { state.searchLoading = false; });
  },
});

export const { clearSearch, clearError } = friendsSlice.actions;
export default friendsSlice.reducer;
