import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { apiv2 } from '../../services/api';

export interface Expense { id: string; group_id: string; paid_by_user_id: string; paid_by_first_name?: string; paid_by_last_name?: string; title: string; amount: number; currency: string; category: string; split_type: string; date?: string; shares: { id: string; user_id: string; amount: number; user_first_name?: string; user_last_name?: string }[]; created_by_user_id?: string; created_at: string; }
export interface BalanceEntry { from_user_id: string; from_name: string; to_user_id: string; to_name: string; amount: number; }
export interface BalanceSummary { balances: BalanceEntry[]; total_group_spend: number; per_person: { user_id: string; name: string; total_paid: number; total_owed: number; net_balance: number }[]; }
export interface Settlement { id: string; from_user_id: string; from_first_name?: string; from_last_name?: string; to_user_id: string; to_first_name?: string; to_last_name?: string; amount: number; notes?: string; created_at: string; }

interface State { expenses: Expense[]; balances: BalanceSummary | null; settlements: Settlement[]; loading: boolean; balancesLoading: boolean; error: string | null; }
const initialState: State = { expenses: [], balances: null, settlements: [], loading: false, balancesLoading: false, error: null };

export const fetchExpenses = createAsyncThunk('expenses/fetchAll', async (groupId: string, { rejectWithValue }) => {
  try { return (await apiv2.get(`/groups/${groupId}/expenses`)).data; } catch (e: any) { return rejectWithValue(e.response?.data?.detail || 'Failed'); }
});
export const createExpense = createAsyncThunk('expenses/create', async ({ groupId, data }: { groupId: string; data: any }, { rejectWithValue }) => {
  try { return (await apiv2.post(`/groups/${groupId}/expenses`, data)).data; } catch (e: any) { return rejectWithValue(e.response?.data?.detail || 'Failed'); }
});
export const deleteExpense = createAsyncThunk('expenses/delete', async ({ groupId, expenseId }: { groupId: string; expenseId: string }, { rejectWithValue }) => {
  try { await apiv2.delete(`/groups/${groupId}/expenses/${expenseId}`); return expenseId; } catch (e: any) { return rejectWithValue(e.response?.data?.detail || 'Failed'); }
});
export const fetchBalances = createAsyncThunk('expenses/fetchBalances', async (groupId: string, { rejectWithValue }) => {
  try { return (await apiv2.get(`/groups/${groupId}/expenses/balances`)).data; } catch (e: any) { return rejectWithValue(e.response?.data?.detail || 'Failed'); }
});
export const createSettlement = createAsyncThunk('expenses/createSettlement', async ({ groupId, data }: { groupId: string; data: any }, { rejectWithValue }) => {
  try { return (await apiv2.post(`/groups/${groupId}/expenses/settlements`, data)).data; } catch (e: any) { return rejectWithValue(e.response?.data?.detail || 'Failed'); }
});
export const fetchSettlements = createAsyncThunk('expenses/fetchSettlements', async (groupId: string, { rejectWithValue }) => {
  try { return (await apiv2.get(`/groups/${groupId}/expenses/settlements`)).data; } catch (e: any) { return rejectWithValue(e.response?.data?.detail || 'Failed'); }
});

const slice = createSlice({
  name: 'expenses', initialState,
  reducers: { clearExpenses: () => initialState },
  extraReducers: (b) => {
    b.addCase(fetchExpenses.pending, (s) => { s.loading = true; })
      .addCase(fetchExpenses.fulfilled, (s, a) => { s.expenses = a.payload; s.loading = false; })
      .addCase(fetchExpenses.rejected, (s) => { s.loading = false; })
      .addCase(createExpense.fulfilled, (s, a) => { s.expenses.unshift(a.payload); })
      .addCase(deleteExpense.fulfilled, (s, a) => { s.expenses = s.expenses.filter(e => e.id !== a.payload); })
      .addCase(fetchBalances.pending, (s) => { s.balancesLoading = true; })
      .addCase(fetchBalances.fulfilled, (s, a) => { s.balances = a.payload; s.balancesLoading = false; })
      .addCase(fetchBalances.rejected, (s) => { s.balancesLoading = false; })
      .addCase(createSettlement.fulfilled, (s, a) => { s.settlements.unshift(a.payload); })
      .addCase(fetchSettlements.fulfilled, (s, a) => { s.settlements = a.payload; });
  },
});

export const { clearExpenses } = slice.actions;
export default slice.reducer;
