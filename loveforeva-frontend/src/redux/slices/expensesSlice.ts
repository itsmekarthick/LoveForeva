import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import apiv2 from '../../services/apiv2';

export interface ExpenseShare {
  id: string;
  user_id: string;
  amount: number;
  user_first_name?: string;
  user_last_name?: string;
}

export interface Expense {
  id: string;
  group_id: string;
  paid_by_user_id: string;
  paid_by_first_name?: string;
  paid_by_last_name?: string;
  title: string;
  amount: number;
  currency: string;
  category: string;
  split_type: string;
  date?: string;
  notes?: string;
  shares: ExpenseShare[];
  created_at: string;
}

export interface BalanceEntry {
  from_user_id: string;
  from_name: string;
  to_user_id: string;
  to_name: string;
  amount: number;
}

export interface PersonSummary {
  user_id: string;
  name: string;
  total_paid: number;
  total_owed: number;
  net_balance: number;
}

export interface BalanceSummary {
  balances: BalanceEntry[];
  total_group_spend: number;
  per_person: PersonSummary[];
}

export interface Settlement {
  id: string;
  from_user_id: string;
  from_first_name?: string;
  from_last_name?: string;
  to_user_id: string;
  to_first_name?: string;
  to_last_name?: string;
  amount: number;
  notes?: string;
  created_at: string;
}

interface ExpensesState {
  expenses: Expense[];
  balances: BalanceSummary | null;
  settlements: Settlement[];
  loading: boolean;
  balancesLoading: boolean;
  error: string | null;
}

const initialState: ExpensesState = {
  expenses: [],
  balances: null,
  settlements: [],
  loading: false,
  balancesLoading: false,
  error: null,
};

export const fetchExpenses = createAsyncThunk('expenses/fetchAll', async (groupId: string, { rejectWithValue }) => {
  try { return (await apiv2.get(`/groups/${groupId}/expenses`)).data; }
  catch (e: any) { return rejectWithValue(e.response?.data?.detail || 'Failed'); }
});

export const createExpense = createAsyncThunk(
  'expenses/create',
  async ({ groupId, data }: { groupId: string; data: any }, { rejectWithValue }) => {
    try { return (await apiv2.post(`/groups/${groupId}/expenses`, data)).data; }
    catch (e: any) { return rejectWithValue(e.response?.data?.detail || 'Failed'); }
  }
);

export const deleteExpense = createAsyncThunk(
  'expenses/delete',
  async ({ groupId, expenseId }: { groupId: string; expenseId: string }, { rejectWithValue }) => {
    try { await apiv2.delete(`/groups/${groupId}/expenses/${expenseId}`); return expenseId; }
    catch (e: any) { return rejectWithValue(e.response?.data?.detail || 'Failed'); }
  }
);

export const fetchBalances = createAsyncThunk('expenses/fetchBalances', async (groupId: string, { rejectWithValue }) => {
  try { return (await apiv2.get(`/groups/${groupId}/expenses/balances`)).data; }
  catch (e: any) { return rejectWithValue(e.response?.data?.detail || 'Failed'); }
});

export const createSettlement = createAsyncThunk(
  'expenses/createSettlement',
  async ({ groupId, data }: { groupId: string; data: any }, { rejectWithValue }) => {
    try { return (await apiv2.post(`/groups/${groupId}/expenses/settlements`, data)).data; }
    catch (e: any) { return rejectWithValue(e.response?.data?.detail || 'Failed'); }
  }
);

export const fetchSettlements = createAsyncThunk('expenses/fetchSettlements', async (groupId: string, { rejectWithValue }) => {
  try { return (await apiv2.get(`/groups/${groupId}/expenses/settlements`)).data; }
  catch (e: any) { return rejectWithValue(e.response?.data?.detail || 'Failed'); }
});

const expensesSlice = createSlice({
  name: 'expenses',
  initialState,
  reducers: {
    clearExpenses: () => initialState,
    clearError: (state) => { state.error = null; },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchExpenses.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(fetchExpenses.fulfilled, (state, action) => { state.expenses = action.payload; state.loading = false; })
      .addCase(fetchExpenses.rejected, (state, action) => { state.loading = false; state.error = action.payload as string; })
      .addCase(createExpense.fulfilled, (state, action) => { state.expenses.unshift(action.payload); })
      .addCase(deleteExpense.fulfilled, (state, action) => {
        state.expenses = state.expenses.filter((e) => e.id !== action.payload);
      })
      .addCase(fetchBalances.pending, (state) => { state.balancesLoading = true; })
      .addCase(fetchBalances.fulfilled, (state, action) => { state.balances = action.payload; state.balancesLoading = false; })
      .addCase(fetchBalances.rejected, (state) => { state.balancesLoading = false; })
      .addCase(createSettlement.fulfilled, (state, action) => { state.settlements.unshift(action.payload); })
      .addCase(fetchSettlements.fulfilled, (state, action) => { state.settlements = action.payload; });
  },
});

export const { clearExpenses, clearError } = expensesSlice.actions;
export default expensesSlice.reducer;
