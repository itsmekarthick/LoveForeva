import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import apiv2 from '../../services/apiv2';

export interface GroupMember {
  id: string;
  user_id: string;
  role: string;
  nickname: string | null;
  status: string;
  joined_at: string | null;
  user?: { first_name: string; last_name: string; email: string; avatar_url: string | null };
}

export interface Group {
  id: string;
  name: string;
  description: string | null;
  group_type: string;
  avatar_url: string | null;
  cover_image_url: string | null;
  member_count: number;
  is_private: boolean;
  created_at: string;
  // couple-specific
  relationship_status?: string;
  first_date?: string;
  // trip-specific
  trip_destination?: string;
  trip_start_date?: string;
  trip_end_date?: string;
}

interface GroupsState {
  groups: Group[];
  currentGroup: Group | null;
  members: GroupMember[];
  loading: boolean;
  membersLoading: boolean;
  error: string | null;
}

const initialState: GroupsState = {
  groups: [],
  currentGroup: null,
  members: [],
  loading: false,
  membersLoading: false,
  error: null,
};

export const fetchGroups = createAsyncThunk('groups/fetchAll', async (_, { rejectWithValue }) => {
  try {
    const response = await apiv2.get('/groups');
    return response.data;
  } catch (error: any) {
    return rejectWithValue(error.response?.data?.detail || 'Failed to fetch groups');
  }
});

export const fetchGroup = createAsyncThunk('groups/fetchOne', async (groupId: string, { rejectWithValue }) => {
  try {
    const response = await apiv2.get(`/groups/${groupId}`);
    return response.data;
  } catch (error: any) {
    return rejectWithValue(error.response?.data?.detail || 'Failed to fetch group');
  }
});

export const createGroup = createAsyncThunk(
  'groups/create',
  async (data: { name: string; group_type: string; description?: string }, { rejectWithValue }) => {
    try {
      const response = await apiv2.post('/groups', data);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.detail || 'Failed to create group');
    }
  }
);

export const updateGroup = createAsyncThunk(
  'groups/update',
  async ({ groupId, data }: { groupId: string; data: Partial<Group> }, { rejectWithValue }) => {
    try {
      const response = await apiv2.put(`/groups/${groupId}`, data);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.detail || 'Failed to update group');
    }
  }
);

export const deleteGroup = createAsyncThunk('groups/delete', async (groupId: string, { rejectWithValue }) => {
  try {
    await apiv2.delete(`/groups/${groupId}`);
    return groupId;
  } catch (error: any) {
    return rejectWithValue(error.response?.data?.detail || 'Failed to delete group');
  }
});

export const fetchMembers = createAsyncThunk('groups/fetchMembers', async (groupId: string, { rejectWithValue }) => {
  try {
    const response = await apiv2.get(`/groups/${groupId}/members`);
    // Backend returns flat fields; map to nested user object for frontend
    return response.data.map((m: any) => ({
      ...m,
      user: m.user || (m.first_name ? { first_name: m.first_name, last_name: m.last_name, email: m.email, avatar_url: m.avatar_url } : undefined),
    }));
  } catch (error: any) {
    return rejectWithValue(error.response?.data?.detail || 'Failed to fetch members');
  }
});

export const inviteMember = createAsyncThunk(
  'groups/inviteMember',
  async ({ groupId, email, userId }: { groupId: string; email?: string; userId?: string }, { rejectWithValue }) => {
    try {
      const payload: Record<string, string> = {};
      if (email) payload.email = email;
      if (userId) payload.user_id = userId;
      const response = await apiv2.post(`/groups/${groupId}/members`, payload);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.detail || 'Failed to invite member');
    }
  }
);

export const removeMember = createAsyncThunk(
  'groups/removeMember',
  async ({ groupId, memberId }: { groupId: string; memberId: string }, { rejectWithValue }) => {
    try {
      await apiv2.delete(`/groups/${groupId}/members/${memberId}`);
      return memberId;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.detail || 'Failed to remove member');
    }
  }
);

const groupsSlice = createSlice({
  name: 'groups',
  initialState,
  reducers: {
    clearCurrentGroup: (state) => {
      state.currentGroup = null;
      state.members = [];
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch all groups
      .addCase(fetchGroups.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(fetchGroups.fulfilled, (state, action) => { state.groups = action.payload; state.loading = false; })
      .addCase(fetchGroups.rejected, (state, action) => { state.loading = false; state.error = action.payload as string; })
      // Fetch one group
      .addCase(fetchGroup.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(fetchGroup.fulfilled, (state, action) => { state.currentGroup = action.payload; state.loading = false; })
      .addCase(fetchGroup.rejected, (state, action) => { state.loading = false; state.error = action.payload as string; })
      // Create group
      .addCase(createGroup.fulfilled, (state, action) => { state.groups.unshift(action.payload); })
      // Update group
      .addCase(updateGroup.fulfilled, (state, action) => {
        const idx = state.groups.findIndex((g) => g.id === action.payload.id);
        if (idx !== -1) state.groups[idx] = action.payload;
        if (state.currentGroup?.id === action.payload.id) state.currentGroup = action.payload;
      })
      // Delete group
      .addCase(deleteGroup.fulfilled, (state, action) => {
        state.groups = state.groups.filter((g) => g.id !== action.payload);
        if (state.currentGroup?.id === action.payload) state.currentGroup = null;
      })
      // Members
      .addCase(fetchMembers.pending, (state) => { state.membersLoading = true; })
      .addCase(fetchMembers.fulfilled, (state, action) => { state.members = action.payload; state.membersLoading = false; })
      .addCase(fetchMembers.rejected, (state) => { state.membersLoading = false; })
      .addCase(inviteMember.fulfilled, (state, action) => { state.members.push(action.payload); })
      .addCase(removeMember.fulfilled, (state, action) => {
        state.members = state.members.filter((m) => m.id !== action.payload);
      });
  },
});

export const { clearCurrentGroup, clearError } = groupsSlice.actions;
export default groupsSlice.reducer;
