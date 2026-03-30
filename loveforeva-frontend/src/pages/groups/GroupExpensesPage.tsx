import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from '../../redux/store';
import { fetchGroup, fetchMembers } from '../../redux/slices/groupsSlice';
import {
  fetchExpenses, createExpense, deleteExpense,
  fetchBalances, createSettlement, fetchSettlements,
  clearExpenses,
} from '../../redux/slices/expensesSlice';

const CATEGORIES = [
  { value: 'food', label: 'Food', icon: '🍽️' },
  { value: 'transport', label: 'Transport', icon: '🚗' },
  { value: 'accommodation', label: 'Stay', icon: '🏨' },
  { value: 'entertainment', label: 'Fun', icon: '🎭' },
  { value: 'shopping', label: 'Shopping', icon: '🛍️' },
  { value: 'other', label: 'Other', icon: '📦' },
];

type Tab = 'expenses' | 'balances' | 'activity';

const GroupExpensesPage: React.FC = () => {
  const { groupId } = useParams<{ groupId: string }>();
  const dispatch = useDispatch<AppDispatch>();
  const { currentGroup, members } = useSelector((state: RootState) => state.groups);
  const { expenses, balances, settlements, loading, balancesLoading } = useSelector((state: RootState) => state.expenses);
  const currentUserId = useSelector((state: RootState) => state.user.user?.id);

  const [tab, setTab] = useState<Tab>('expenses');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    title: '', amount: '', category: 'food', paid_by_user_id: '',
    split_type: 'equal', date: new Date().toISOString().split('T')[0], notes: '',
  });
  const [selectedMembers, setSelectedMembers] = useState<string[]>([]);
  const [exactAmounts, setExactAmounts] = useState<Record<string, string>>({});
  const [percentages, setPercentages] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [settleForm, setSettleForm] = useState<{ from: string; to: string; amount: string } | null>(null);

  useEffect(() => {
    if (groupId) {
      dispatch(fetchGroup(groupId));
      dispatch(fetchMembers(groupId));
      dispatch(fetchExpenses(groupId));
    }
    return () => { dispatch(clearExpenses()); };
  }, [dispatch, groupId]);

  useEffect(() => {
    if (tab === 'balances' && groupId) dispatch(fetchBalances(groupId));
    if (tab === 'activity' && groupId) dispatch(fetchSettlements(groupId));
  }, [tab, groupId, dispatch]);

  // Auto-select all members and default payer
  useEffect(() => {
    if (members.length > 0) {
      setSelectedMembers(members.filter(m => m.status === 'active').map(m => m.user_id));
      if (!form.paid_by_user_id && currentUserId) {
        setForm(f => ({ ...f, paid_by_user_id: currentUserId }));
      }
    }
  }, [members, currentUserId, form.paid_by_user_id]);

  const activeMembers = members.filter(m => m.status === 'active');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!groupId || !form.title || !form.amount || !form.paid_by_user_id) return;
    setSubmitting(true);

    const data: any = {
      title: form.title,
      amount: Number(form.amount),
      category: form.category,
      paid_by_user_id: form.paid_by_user_id,
      split_type: form.split_type,
      date: form.date || undefined,
      notes: form.notes || undefined,
    };

    if (form.split_type === 'equal') {
      data.shares = selectedMembers.map(uid => ({ user_id: uid }));
    } else if (form.split_type === 'exact') {
      data.shares = selectedMembers.map(uid => ({ user_id: uid, amount: Number(exactAmounts[uid] || 0) }));
    } else if (form.split_type === 'percentage') {
      data.shares = selectedMembers.map(uid => ({ user_id: uid, percentage: Number(percentages[uid] || 0) }));
    }

    await dispatch(createExpense({ groupId, data }));
    setShowForm(false);
    setForm({ title: '', amount: '', category: 'food', paid_by_user_id: currentUserId || '', split_type: 'equal', date: new Date().toISOString().split('T')[0], notes: '' });
    setExactAmounts({});
    setPercentages({});
    setSubmitting(false);
  };

  const handleSettle = async () => {
    if (!groupId || !settleForm) return;
    await dispatch(createSettlement({
      groupId,
      data: { from_user_id: settleForm.from, to_user_id: settleForm.to, amount: Number(settleForm.amount) },
    }));
    setSettleForm(null);
    dispatch(fetchBalances(groupId));
  };

  const toggleMember = (uid: string) => {
    setSelectedMembers(prev => prev.includes(uid) ? prev.filter(id => id !== uid) : [...prev, uid]);
  };

  const getMemberName = (uid: string) => {
    const m = activeMembers.find(m => m.user_id === uid);
    return m?.user ? `${m.user.first_name} ${m.user.last_name}` : 'Unknown';
  };

  const getCategoryIcon = (cat: string) => CATEGORIES.find(c => c.value === cat)?.icon || '📦';

  const exactSum = selectedMembers.reduce((s, uid) => s + Number(exactAmounts[uid] || 0), 0);
  const pctSum = selectedMembers.reduce((s, uid) => s + Number(percentages[uid] || 0), 0);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-pink-50/30 to-gray-50">
      <div className="max-w-3xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-extrabold text-gray-900">
              {currentGroup?.name ? `${currentGroup.name} - Expenses` : 'Expenses'}
            </h1>
            <p className="text-sm text-gray-500 mt-0.5">Track and split group expenses</p>
          </div>
          {tab === 'expenses' && (
            <button
              onClick={() => setShowForm(!showForm)}
              className="px-5 py-2.5 bg-gradient-to-r from-pink-500 to-rose-500 text-white text-sm font-semibold rounded-xl hover:shadow-lg hover:shadow-pink-200 transition-all duration-300"
            >
              {showForm ? 'Cancel' : '+ Add Expense'}
            </button>
          )}
        </div>

        {/* Tabs */}
        <div className="flex gap-1 mb-6 bg-white/80 border border-gray-100 p-1 rounded-xl shadow-sm">
          {([['expenses', 'Expenses'], ['balances', 'Balances'], ['activity', 'Activity']] as [Tab, string][]).map(([key, label]) => (
            <button
              key={key}
              onClick={() => setTab(key)}
              className={`flex-1 py-2.5 text-sm font-semibold rounded-lg transition-all ${
                tab === key ? 'bg-white text-pink-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* ─── Expenses Tab ─── */}
        {tab === 'expenses' && (
          <>
            {showForm && (
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 mb-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4">New Expense</h3>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-1">Title</label>
                      <input type="text" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })}
                        className="w-full px-3 py-2.5 border-2 border-gray-200 rounded-xl focus:border-pink-400 focus:ring-2 focus:ring-pink-100 transition-all text-sm" placeholder="Dinner, Uber, etc." required />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-1">Amount</label>
                      <input type="number" step="0.01" min="0.01" value={form.amount} onChange={e => setForm({ ...form, amount: e.target.value })}
                        className="w-full px-3 py-2.5 border-2 border-gray-200 rounded-xl focus:border-pink-400 focus:ring-2 focus:ring-pink-100 transition-all text-sm" placeholder="0.00" required />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-1">Category</label>
                      <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}
                        className="w-full px-3 py-2.5 border-2 border-gray-200 rounded-xl focus:border-pink-400 focus:ring-2 focus:ring-pink-100 transition-all text-sm bg-white">
                        {CATEGORIES.map(c => <option key={c.value} value={c.value}>{c.icon} {c.label}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-1">Paid by</label>
                      <select value={form.paid_by_user_id} onChange={e => setForm({ ...form, paid_by_user_id: e.target.value })}
                        className="w-full px-3 py-2.5 border-2 border-gray-200 rounded-xl focus:border-pink-400 focus:ring-2 focus:ring-pink-100 transition-all text-sm bg-white">
                        <option value="">Select...</option>
                        {activeMembers.map(m => (
                          <option key={m.user_id} value={m.user_id}>
                            {m.user ? `${m.user.first_name} ${m.user.last_name}` : m.user_id}
                            {m.user_id === currentUserId ? ' (you)' : ''}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">Date</label>
                    <input type="date" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })}
                      className="w-full px-3 py-2.5 border-2 border-gray-200 rounded-xl focus:border-pink-400 focus:ring-2 focus:ring-pink-100 transition-all text-sm" />
                  </div>

                  {/* Split Type */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Split</label>
                    <div className="flex gap-2">
                      {['equal', 'exact', 'percentage'].map(st => (
                        <button key={st} type="button" onClick={() => setForm({ ...form, split_type: st })}
                          className={`flex-1 py-2 text-sm font-semibold rounded-lg transition-all ${
                            form.split_type === st ? 'bg-pink-500 text-white shadow-sm' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                          }`}>
                          {st === 'equal' ? 'Equal' : st === 'exact' ? 'Exact' : 'Percentage'}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Member Selection */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Split among</label>
                    <div className="space-y-2">
                      {activeMembers.map(m => {
                        const name = m.user ? `${m.user.first_name} ${m.user.last_name}` : 'Unknown';
                        const checked = selectedMembers.includes(m.user_id);
                        return (
                          <div key={m.user_id} className="flex items-center gap-3 p-2 rounded-lg bg-gray-50">
                            <input type="checkbox" checked={checked} onChange={() => toggleMember(m.user_id)}
                              className="w-4 h-4 accent-pink-500 rounded" />
                            <span className="flex-1 text-sm text-gray-800">{name}{m.user_id === currentUserId ? ' (you)' : ''}</span>

                            {form.split_type === 'equal' && checked && form.amount && (
                              <span className="text-xs text-gray-500">
                                ${(Number(form.amount) / selectedMembers.length).toFixed(2)}
                              </span>
                            )}
                            {form.split_type === 'exact' && checked && (
                              <input type="number" step="0.01" placeholder="0.00"
                                value={exactAmounts[m.user_id] || ''}
                                onChange={e => setExactAmounts({ ...exactAmounts, [m.user_id]: e.target.value })}
                                className="w-24 px-2 py-1 border border-gray-200 rounded-lg text-sm text-right" />
                            )}
                            {form.split_type === 'percentage' && checked && (
                              <div className="flex items-center gap-1">
                                <input type="number" step="0.1" placeholder="0"
                                  value={percentages[m.user_id] || ''}
                                  onChange={e => setPercentages({ ...percentages, [m.user_id]: e.target.value })}
                                  className="w-20 px-2 py-1 border border-gray-200 rounded-lg text-sm text-right" />
                                <span className="text-xs text-gray-400">%</span>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                    {form.split_type === 'exact' && form.amount && (
                      <p className={`text-xs mt-1 ${Math.abs(exactSum - Number(form.amount)) < 0.02 ? 'text-green-600' : 'text-red-500'}`}>
                        Total: ${exactSum.toFixed(2)} / ${Number(form.amount).toFixed(2)}
                      </p>
                    )}
                    {form.split_type === 'percentage' && (
                      <p className={`text-xs mt-1 ${Math.abs(pctSum - 100) < 0.2 ? 'text-green-600' : 'text-red-500'}`}>
                        Total: {pctSum.toFixed(1)}% / 100%
                      </p>
                    )}
                  </div>

                  <button type="submit" disabled={submitting}
                    className="w-full py-3 bg-gradient-to-r from-pink-500 to-rose-500 text-white font-semibold rounded-xl hover:shadow-lg hover:shadow-pink-200 transition-all duration-300 disabled:opacity-50">
                    {submitting ? 'Adding...' : 'Add Expense'}
                  </button>
                </form>
              </div>
            )}

            {/* Expense List */}
            {loading ? (
              <div className="flex justify-center py-16"><div className="animate-spin rounded-full h-10 w-10 border-b-2 border-pink-500" /></div>
            ) : expenses.length === 0 ? (
              <div className="text-center py-20">
                <div className="w-20 h-20 mx-auto mb-5 rounded-full bg-gradient-to-br from-pink-100 to-rose-100 flex items-center justify-center">
                  <span className="text-4xl">💰</span>
                </div>
                <h3 className="text-lg font-bold text-gray-800 mb-2">No expenses yet</h3>
                <p className="text-gray-500 text-sm">Add your first expense to start tracking</p>
              </div>
            ) : (
              <div className="space-y-3">
                {expenses.map(exp => (
                  <div key={exp.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 hover:shadow-md transition-shadow">
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-pink-50 to-rose-50 flex items-center justify-center text-xl flex-shrink-0">
                        {getCategoryIcon(exp.category)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between">
                          <div>
                            <p className="font-semibold text-gray-900">{exp.title}</p>
                            <p className="text-xs text-gray-500 mt-0.5">
                              Paid by {exp.paid_by_first_name ? `${exp.paid_by_first_name} ${exp.paid_by_last_name}` : getMemberName(exp.paid_by_user_id)}
                              {exp.date && ` · ${exp.date}`}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="font-bold text-gray-900">${exp.amount.toFixed(2)}</p>
                            <p className="text-xs text-gray-400">{exp.split_type} · {exp.shares.length} people</p>
                          </div>
                        </div>
                      </div>
                      {(exp.created_by_user_id === currentUserId) && (
                        <button onClick={() => groupId && window.confirm('Delete this expense?') && dispatch(deleteExpense({ groupId, expenseId: exp.id }))}
                          className="text-gray-300 hover:text-red-500 transition-colors text-sm mt-1">✕</button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {/* ─── Balances Tab ─── */}
        {tab === 'balances' && (
          balancesLoading ? (
            <div className="flex justify-center py-16"><div className="animate-spin rounded-full h-10 w-10 border-b-2 border-pink-500" /></div>
          ) : !balances ? (
            <div className="text-center py-16 text-gray-500">No data</div>
          ) : (
            <div className="space-y-6">
              {/* Total Spend */}
              <div className="bg-gradient-to-r from-pink-500 to-rose-500 rounded-2xl p-5 text-white shadow-lg shadow-pink-200">
                <p className="text-sm font-medium opacity-80">Total Group Spend</p>
                <p className="text-3xl font-extrabold mt-1">${balances.total_group_spend.toFixed(2)}</p>
              </div>

              {/* Per Person */}
              <div>
                <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">Per Person</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {balances.per_person.map(p => (
                    <div key={p.user_id} className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
                      <p className="font-semibold text-gray-900 text-sm">{p.name}</p>
                      <div className="flex justify-between mt-2 text-xs text-gray-500">
                        <span>Paid: ${p.total_paid.toFixed(2)}</span>
                        <span>Share: ${p.total_owed.toFixed(2)}</span>
                      </div>
                      <p className={`text-sm font-bold mt-1 ${p.net_balance >= 0 ? 'text-green-600' : 'text-red-500'}`}>
                        {p.net_balance >= 0 ? `Gets back $${p.net_balance.toFixed(2)}` : `Owes $${Math.abs(p.net_balance).toFixed(2)}`}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Who Owes Whom */}
              <div>
                <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">Settle Up</h3>
                {balances.balances.length === 0 ? (
                  <div className="text-center py-10">
                    <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-green-100 flex items-center justify-center">
                      <span className="text-3xl">✅</span>
                    </div>
                    <p className="font-semibold text-green-700">All settled up!</p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {balances.balances.map((b, i) => (
                      <div key={i} className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 flex items-center gap-3">
                        <div className="flex-1">
                          <p className="text-sm text-gray-800">
                            <span className="font-semibold">{b.from_name}</span>
                            <span className="text-gray-400 mx-2">owes</span>
                            <span className="font-semibold">{b.to_name}</span>
                          </p>
                          <p className="text-lg font-bold text-red-500">${b.amount.toFixed(2)}</p>
                        </div>
                        <button
                          onClick={() => setSettleForm({ from: b.from_user_id, to: b.to_user_id, amount: b.amount.toFixed(2) })}
                          className="px-4 py-2 bg-gradient-to-r from-green-500 to-emerald-500 text-white text-sm font-semibold rounded-xl hover:shadow-lg transition-all"
                        >
                          Settle
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Settle Form */}
              {settleForm && (
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
                  <h3 className="font-bold text-gray-900 mb-3">Record Settlement</h3>
                  <p className="text-sm text-gray-600 mb-3">
                    {getMemberName(settleForm.from)} pays {getMemberName(settleForm.to)}
                  </p>
                  <div className="flex gap-3">
                    <input type="number" step="0.01" value={settleForm.amount}
                      onChange={e => setSettleForm({ ...settleForm, amount: e.target.value })}
                      className="flex-1 px-3 py-2.5 border-2 border-gray-200 rounded-xl focus:border-pink-400 focus:ring-2 focus:ring-pink-100 text-sm" />
                    <button onClick={handleSettle}
                      className="px-5 py-2.5 bg-gradient-to-r from-green-500 to-emerald-500 text-white text-sm font-semibold rounded-xl">
                      Confirm
                    </button>
                    <button onClick={() => setSettleForm(null)}
                      className="px-4 py-2.5 bg-gray-100 text-gray-600 text-sm rounded-xl">Cancel</button>
                  </div>
                </div>
              )}
            </div>
          )
        )}

        {/* ─── Activity Tab ─── */}
        {tab === 'activity' && (
          settlements.length === 0 ? (
            <div className="text-center py-20">
              <div className="w-20 h-20 mx-auto mb-5 rounded-full bg-gradient-to-br from-pink-100 to-rose-100 flex items-center justify-center">
                <span className="text-4xl">🤝</span>
              </div>
              <h3 className="text-lg font-bold text-gray-800 mb-2">No settlements yet</h3>
              <p className="text-gray-500 text-sm">Settlements will appear here when members settle up</p>
            </div>
          ) : (
            <div className="space-y-2">
              {settlements.map(s => (
                <div key={s.id} className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-800">
                        <span className="font-semibold">{s.from_first_name} {s.from_last_name}</span>
                        <span className="text-gray-400 mx-2">paid</span>
                        <span className="font-semibold">{s.to_first_name} {s.to_last_name}</span>
                      </p>
                      {s.notes && <p className="text-xs text-gray-500 mt-0.5">{s.notes}</p>}
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-green-600">${s.amount.toFixed(2)}</p>
                      <p className="text-xs text-gray-400">{new Date(s.created_at).toLocaleDateString()}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )
        )}
      </div>
    </div>
  );
};

export default GroupExpensesPage;
