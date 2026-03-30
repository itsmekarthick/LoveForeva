import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { apiv2 } from '../../services/api';

export interface FriendUser { id: string; first_name: string; last_name: string; username: string | null; email: string; avatar_url: string | null; }
export interface Friend { id: string; friend: FriendUser; created_at: string; }
export interface FriendRequest { id: string; from?: FriendUser; to?: FriendUser; created_at: string; }
export interface UserSearchResult { id: string; first_name: string; last_name: string; username: string | null; avatar_url: string | null; friendship_status: string | null; friendship_id: string | null; }

interface FriendsState { friends: Friend[]; pendingRequests: FriendRequest[]; sentRequests: FriendRequest[]; searchResults: UserSearchResult[]; loading: boolean; searchLoading: boolean; error: string | null; }
const initialState: FriendsState = { friends: [], pendingRequests: [], sentRequests: [], searchResults: [], loading: false, searchLoading: false, error: null };

export const fetchFriends = createAsyncThunk('friends/fetchAll', async (_, { rejectWithValue }) => {
  try { return (await apiv2.get('/friends')).data; } catch (e: any) { return rejectWithValue(e.response?.data?.detail || 'Failed'); }
});
export const fetchPendingRequests = createAsyncThunk('friends/fetchPending', async (_, { rejectWithValue }) => {
  try { return (await apiv2.get('/friends/requests')).data; } catch (e: any) { return rejectWithValue(e.response?.data?.detail || 'Failed'); }
});
export const fetchSentRequests = createAsyncThunk('friends/fetchSent', async (_, { rejectWithValue }) => {
  try { return (await apiv2.get('/friends/requests/sent')).data; } catch (e: any) { return rejectWithValue(e.response?.data?.detail || 'Failed'); }
});
export const sendFriendRequest = createAsyncThunk('friends/sendRequest', async (userId: string, { rejectWithValue }) => {
  try { return (await apiv2.post('/friends/requests', { user_id: userId })).data; } catch (e: any) { return rejectWithValue(e.response?.data?.detail || 'Failed'); }
});
export const acceptRequest = createAsyncThunk('friends/accept', async (id: string, { rejectWithValue }) => {
  try { return (await apiv2.post(`/friends/requests/${id}/accept`)).data; } catch (e: any) { return rejectWithValue(e.response?.data?.detail || 'Failed'); }
});
export const declineRequest = createAsyncThunk('friends/decline', async (id: string, { rejectWithValue }) => {
  try { return (await apiv2.post(`/friends/requests/${id}/decline`)).data; } catch (e: any) { return rejectWithValue(e.response?.data?.detail || 'Failed'); }
});
export const unfriend = createAsyncThunk('friends/unfriend', async (id: string, { rejectWithValue }) => {
  try { await apiv2.delete(`/friends/${id}`); return id; } catch (e: any) { return rejectWithValue(e.response?.data?.detail || 'Failed'); }
});
export const searchUsers = createAsyncThunk('friends/search', async (query: string, { rejectWithValue }) => {
  try { return (await apiv2.get(`/friends/search?q=${encodeURIComponent(query)}`)).data; } catch (e: any) { return rejectWithValue(e.response?.data?.detail || 'Failed'); }
});

const friendsSlice = createSlice({
  name: 'friends', initialState,
  reducers: { clearSearch: (s) => { s.searchResults = []; } },
  extraReducers: (b) => {
    b.addCase(fetchFriends.pending, (s) => { s.loading = true; })
      .addCase(fetchFriends.fulfilled, (s, a) => { s.friends = a.payload; s.loading = false; })
      .addCase(fetchFriends.rejected, (s) => { s.loading = false; })
      .addCase(fetchPendingRequests.fulfilled, (s, a) => { s.pendingRequests = a.payload; })
      .addCase(fetchSentRequests.fulfilled, (s, a) => { s.sentRequests = a.payload; })
      .addCase(acceptRequest.fulfilled, (s, a) => { s.pendingRequests = s.pendingRequests.filter(r => r.id !== a.payload.id); })
      .addCase(declineRequest.fulfilled, (s, a) => { s.pendingRequests = s.pendingRequests.filter(r => r.id !== a.payload.id); s.sentRequests = s.sentRequests.filter(r => r.id !== a.payload.id); })
      .addCase(unfriend.fulfilled, (s, a) => { s.friends = s.friends.filter(f => f.id !== a.payload); })
      .addCase(searchUsers.pending, (s) => { s.searchLoading = true; })
      .addCase(searchUsers.fulfilled, (s, a) => { s.searchResults = a.payload; s.searchLoading = false; })
      .addCase(searchUsers.rejected, (s) => { s.searchLoading = false; });
  },
});

export const { clearSearch } = friendsSlice.actions;
export default friendsSlice.reducer;
