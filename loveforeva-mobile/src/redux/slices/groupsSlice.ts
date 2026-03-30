import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { apiv2 } from '../../services/api';

export interface GroupMember {
  id: string; user_id: string; role: string; nickname: string | null; status: string; joined_at: string | null;
  user?: { first_name: string; last_name: string; email: string; avatar_url: string | null };
}
export interface Group {
  id: string; name: string; description: string | null; group_type: string;
  avatar_url: string | null; cover_image_url: string | null; member_count: number; created_at: string;
}

interface GroupsState { groups: Group[]; currentGroup: Group | null; members: GroupMember[]; loading: boolean; error: string | null; }
const initialState: GroupsState = { groups: [], currentGroup: null, members: [], loading: false, error: null };

export const fetchGroups = createAsyncThunk('groups/fetchAll', async (_, { rejectWithValue }) => {
  try { return (await apiv2.get('/groups')).data; } catch (e: any) { return rejectWithValue(e.response?.data?.detail || 'Failed'); }
});
export const fetchGroup = createAsyncThunk('groups/fetchOne', async (id: string, { rejectWithValue }) => {
  try { return (await apiv2.get(`/groups/${id}`)).data; } catch (e: any) { return rejectWithValue(e.response?.data?.detail || 'Failed'); }
});
export const createGroup = createAsyncThunk('groups/create', async (data: any, { rejectWithValue }) => {
  try { return (await apiv2.post('/groups', data)).data; } catch (e: any) { return rejectWithValue(e.response?.data?.detail || 'Failed'); }
});
export const deleteGroup = createAsyncThunk('groups/delete', async (id: string, { rejectWithValue }) => {
  try { await apiv2.delete(`/groups/${id}`); return id; } catch (e: any) { return rejectWithValue(e.response?.data?.detail || 'Failed'); }
});
export const fetchMembers = createAsyncThunk('groups/fetchMembers', async (groupId: string, { rejectWithValue }) => {
  try {
    const r = await apiv2.get(`/groups/${groupId}/members`);
    return r.data.map((m: any) => ({
      ...m, user: m.user || (m.first_name ? { first_name: m.first_name, last_name: m.last_name, email: m.email, avatar_url: m.avatar_url } : undefined),
    }));
  } catch (e: any) { return rejectWithValue(e.response?.data?.detail || 'Failed'); }
});
export const inviteMember = createAsyncThunk('groups/inviteMember',
  async ({ groupId, email, userId }: { groupId: string; email?: string; userId?: string }, { rejectWithValue }) => {
    try { const p: any = {}; if (email) p.email = email; if (userId) p.user_id = userId; return (await apiv2.post(`/groups/${groupId}/members`, p)).data; }
    catch (e: any) { return rejectWithValue(e.response?.data?.detail || 'Failed'); }
  }
);
export const removeMember = createAsyncThunk('groups/removeMember',
  async ({ groupId, memberId }: { groupId: string; memberId: string }, { rejectWithValue }) => {
    try { await apiv2.delete(`/groups/${groupId}/members/${memberId}`); return memberId; }
    catch (e: any) { return rejectWithValue(e.response?.data?.detail || 'Failed'); }
  }
);

const groupsSlice = createSlice({
  name: 'groups', initialState,
  reducers: { clearCurrentGroup: (s) => { s.currentGroup = null; s.members = []; } },
  extraReducers: (b) => {
    b.addCase(fetchGroups.pending, (s) => { s.loading = true; })
      .addCase(fetchGroups.fulfilled, (s, a) => { s.groups = a.payload; s.loading = false; })
      .addCase(fetchGroups.rejected, (s) => { s.loading = false; })
      .addCase(fetchGroup.fulfilled, (s, a) => { s.currentGroup = a.payload; })
      .addCase(createGroup.fulfilled, (s, a) => { s.groups.unshift(a.payload); })
      .addCase(deleteGroup.fulfilled, (s, a) => { s.groups = s.groups.filter(g => g.id !== a.payload); })
      .addCase(fetchMembers.fulfilled, (s, a) => { s.members = a.payload; })
      .addCase(inviteMember.fulfilled, (s, a) => { s.members.push(a.payload); })
      .addCase(removeMember.fulfilled, (s, a) => { s.members = s.members.filter(m => m.id !== a.payload); });
  },
});

export const { clearCurrentGroup } = groupsSlice.actions;
export default groupsSlice.reducer;
