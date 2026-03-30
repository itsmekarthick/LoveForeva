import React from 'react';
import { useEffect, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, TextInput, ScrollView, StyleSheet, SafeAreaView, Alert, Switch } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from '../../../../src/redux/store';
import { fetchGroup, fetchMembers } from '../../../../src/redux/slices/groupsSlice';
import { fetchExpenses, createExpense, deleteExpense, fetchBalances, createSettlement, fetchSettlements, clearExpenses } from '../../../../src/redux/slices/expensesSlice';
import EmptyState from '../../../../src/components/EmptyState';
import LoadingScreen from '../../../../src/components/LoadingScreen';

const CAT_ICONS: Record<string, string> = { food: '🍽️', transport: '🚗', accommodation: '🏨', entertainment: '🎭', shopping: '🛍️', other: '📦' };
const CATEGORIES = ['food', 'transport', 'accommodation', 'entertainment', 'shopping', 'other'];
type Tab = 'expenses' | 'balances' | 'activity';
type SplitType = 'equal' | 'exact' | 'percentage';

export default function GroupExpensesScreen() {
  const { groupId } = useLocalSearchParams<{ groupId: string }>();
  const dispatch = useDispatch<AppDispatch>();
  const { members } = useSelector((s: RootState) => s.groups);
  const { expenses, balances, settlements, loading, balancesLoading } = useSelector((s: RootState) => s.expenses);
  const currentUserId = useSelector((s: RootState) => s.user.current?.id);
  const [tab, setTab] = useState<Tab>('expenses');
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('food');
  const [paidBy, setPaidBy] = useState('');
  const [splitType, setSplitType] = useState<SplitType>('equal');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [notes, setNotes] = useState('');
  const [selectedMembers, setSelectedMembers] = useState<string[]>([]);
  const [exactAmounts, setExactAmounts] = useState<Record<string, string>>({});
  const [percentages, setPercentages] = useState<Record<string, string>>({});

  const activeMembers = members.filter(m => m.status === 'active');
  const getMemberName = (uid: string) => { const m = activeMembers.find(x => x.user_id === uid); return m?.user ? `${m.user.first_name} ${m.user.last_name}` : 'Unknown'; };

  useEffect(() => {
    if (groupId) { dispatch(fetchGroup(groupId)); dispatch(fetchMembers(groupId)); dispatch(fetchExpenses(groupId)); }
    return () => { dispatch(clearExpenses()); };
  }, [dispatch, groupId]);

  useEffect(() => {
    if (tab === 'balances' && groupId) dispatch(fetchBalances(groupId));
    if (tab === 'activity' && groupId) dispatch(fetchSettlements(groupId));
  }, [tab, groupId, dispatch]);

  useEffect(() => {
    if (activeMembers.length > 0) {
      setSelectedMembers(activeMembers.map(m => m.user_id));
      if (!paidBy && currentUserId) setPaidBy(currentUserId);
    }
  }, [activeMembers.length, currentUserId]);

  const resetForm = () => { setTitle(''); setAmount(''); setCategory('food'); setSplitType('equal'); setDate(new Date().toISOString().split('T')[0]); setNotes(''); setExactAmounts({}); setPercentages({}); setSelectedMembers(activeMembers.map(m => m.user_id)); setShowForm(false); };

  const handleAdd = async () => {
    if (!groupId || !title || !amount || !paidBy) return;
    const data: any = { title, amount: Number(amount), category, paid_by_user_id: paidBy, split_type: splitType, date: date || undefined, notes: notes || undefined };
    if (splitType === 'equal') data.shares = selectedMembers.map(uid => ({ user_id: uid }));
    else if (splitType === 'exact') data.shares = selectedMembers.map(uid => ({ user_id: uid, amount: Number(exactAmounts[uid] || 0) }));
    else if (splitType === 'percentage') data.shares = selectedMembers.map(uid => ({ user_id: uid, percentage: Number(percentages[uid] || 0) }));
    await dispatch(createExpense({ groupId, data }));
    resetForm();
  };

  const handleSettle = (fromId: string, toId: string, amt: number) => {
    if (!groupId) return;
    Alert.alert('Settle Up', `${getMemberName(fromId)} pays ${getMemberName(toId)} $${amt.toFixed(2)}?`, [
      { text: 'Cancel' },
      { text: 'Confirm', onPress: async () => { await dispatch(createSettlement({ groupId, data: { from_user_id: fromId, to_user_id: toId, amount: amt } })); dispatch(fetchBalances(groupId)); } },
    ]);
  };

  const toggleMember = (uid: string) => setSelectedMembers(prev => prev.includes(uid) ? prev.filter(id => id !== uid) : [...prev, uid]);
  const exactSum = selectedMembers.reduce((s, uid) => s + Number(exactAmounts[uid] || 0), 0);
  const pctSum = selectedMembers.reduce((s, uid) => s + Number(percentages[uid] || 0), 0);

  return (
    <SafeAreaView style={s.safe}>
      <View style={s.header}>
        <Text style={s.headerTitle}>Expenses</Text>
        {tab === 'expenses' && <TouchableOpacity style={s.addBtn} onPress={() => setShowForm(!showForm)}><Text style={s.addText}>{showForm ? 'Cancel' : '+ Add'}</Text></TouchableOpacity>}
      </View>

      <View style={s.tabs}>
        {(['expenses', 'balances', 'activity'] as Tab[]).map(t => (
          <TouchableOpacity key={t} style={[s.tab, tab === t && s.tabActive]} onPress={() => setTab(t)}>
            <Text style={[s.tabText, tab === t && s.tabTextActive]}>{t === 'expenses' ? 'Expenses' : t === 'balances' ? 'Balances' : 'Activity'}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {tab === 'expenses' && (
        <ScrollView contentContainerStyle={s.content}>
          {showForm && (
            <View style={s.formCard}>
              <Text style={s.formTitle}>New Expense</Text>
              <View style={s.formRow}><View style={s.flex}><Text style={s.label}>Title</Text><TextInput style={s.input} value={title} onChangeText={setTitle} placeholder="Dinner, Uber..." /></View>
                <View style={{ width: 100 }}><Text style={s.label}>Amount</Text><TextInput style={s.input} value={amount} onChangeText={setAmount} placeholder="0.00" keyboardType="decimal-pad" /></View></View>

              <Text style={s.label}>Category</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}><View style={s.chipRow}>{CATEGORIES.map(c => (
                <TouchableOpacity key={c} style={[s.chip, category === c && s.chipActive]} onPress={() => setCategory(c)}><Text style={{ fontSize: 12 }}>{CAT_ICONS[c]} {c}</Text></TouchableOpacity>
              ))}</View></ScrollView>

              <Text style={s.label}>Paid by</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}><View style={s.chipRow}>{activeMembers.map(m => (
                <TouchableOpacity key={m.user_id} style={[s.chip, paidBy === m.user_id && s.chipActive]} onPress={() => setPaidBy(m.user_id)}>
                  <Text style={{ fontSize: 12 }}>{m.user?.first_name || 'Unknown'}{m.user_id === currentUserId ? ' (me)' : ''}</Text>
                </TouchableOpacity>
              ))}</View></ScrollView>

              <Text style={s.label}>Date</Text>
              <TextInput style={s.input} value={date} onChangeText={setDate} placeholder="YYYY-MM-DD" />

              <Text style={s.label}>Split type</Text>
              <View style={s.splitRow}>{(['equal', 'exact', 'percentage'] as SplitType[]).map(st => (
                <TouchableOpacity key={st} style={[s.splitBtn, splitType === st && s.splitBtnActive]} onPress={() => setSplitType(st)}>
                  <Text style={[s.splitText, splitType === st && { color: '#FFF' }]}>{st === 'equal' ? 'Equal' : st === 'exact' ? 'Exact' : '%'}</Text>
                </TouchableOpacity>
              ))}</View>

              <Text style={s.label}>Split among</Text>
              {activeMembers.map(m => { const on = selectedMembers.includes(m.user_id); const nm = m.user ? `${m.user.first_name} ${m.user.last_name}` : 'Unknown'; return (
                <View key={m.user_id} style={s.memberRow}>
                  <Switch value={on} onValueChange={() => toggleMember(m.user_id)} trackColor={{ true: '#F9A8D4' }} thumbColor={on ? '#EC4899' : '#CCC'} />
                  <Text style={[s.memberName, s.flex]} numberOfLines={1}>{nm}</Text>
                  {splitType === 'equal' && on && amount ? <Text style={s.shareHint}>${(Number(amount) / selectedMembers.length).toFixed(2)}</Text> : null}
                  {splitType === 'exact' && on ? <TextInput style={s.shareInput} value={exactAmounts[m.user_id] || ''} onChangeText={v => setExactAmounts({ ...exactAmounts, [m.user_id]: v })} placeholder="0.00" keyboardType="decimal-pad" /> : null}
                  {splitType === 'percentage' && on ? <View style={s.pctWrap}><TextInput style={s.shareInput} value={percentages[m.user_id] || ''} onChangeText={v => setPercentages({ ...percentages, [m.user_id]: v })} placeholder="0" keyboardType="decimal-pad" /><Text style={{ fontSize: 11, color: '#9CA3AF' }}>%</Text></View> : null}
                </View>
              ); })}
              {splitType === 'exact' && amount ? <Text style={[s.validText, Math.abs(exactSum - Number(amount)) < 0.02 ? s.validOk : s.validErr]}>Total: ${exactSum.toFixed(2)} / ${Number(amount).toFixed(2)}</Text> : null}
              {splitType === 'percentage' ? <Text style={[s.validText, Math.abs(pctSum - 100) < 0.2 ? s.validOk : s.validErr]}>Total: {pctSum.toFixed(1)}% / 100%</Text> : null}

              <Text style={s.label}>Notes (optional)</Text>
              <TextInput style={[s.input, { height: 50, textAlignVertical: 'top' }]} value={notes} onChangeText={setNotes} placeholder="Add notes..." multiline />

              <TouchableOpacity style={s.submitBtn} onPress={handleAdd}><Text style={s.submitText}>Add Expense</Text></TouchableOpacity>
            </View>
          )}

          {loading ? <LoadingScreen /> : expenses.length === 0 ? <EmptyState icon="💰" title="No expenses yet" subtitle="Add your first expense" /> :
            expenses.map(exp => (
              <View key={exp.id} style={s.expCard}>
                <View style={s.expIcon}><Text style={{ fontSize: 18 }}>{CAT_ICONS[exp.category] || '📦'}</Text></View>
                <View style={s.flex}><Text style={s.expTitle}>{exp.title}</Text><Text style={s.expMeta}>Paid by {exp.paid_by_first_name ? `${exp.paid_by_first_name} ${exp.paid_by_last_name}` : getMemberName(exp.paid_by_user_id)}{exp.date ? ` · ${exp.date}` : ''}</Text></View>
                <View style={{ alignItems: 'flex-end' }}><Text style={s.expAmount}>${exp.amount.toFixed(2)}</Text><Text style={s.expSplit}>{exp.split_type} · {exp.shares.length}</Text></View>
              </View>
            ))}
        </ScrollView>
      )}

      {tab === 'balances' && (
        <ScrollView contentContainerStyle={s.content}>
          {balancesLoading ? <LoadingScreen /> : !balances ? null : (<>
            <View style={s.totalCard}><Text style={s.totalLabel}>Total Group Spend</Text><Text style={s.totalAmount}>${balances.total_group_spend.toFixed(2)}</Text></View>
            {balances.per_person.map(p => (<View key={p.user_id} style={s.personCard}><Text style={s.personName}>{p.name}</Text><Text style={s.personMeta}>Paid ${p.total_paid.toFixed(2)} · Share ${p.total_owed.toFixed(2)}</Text><Text style={[s.personNet, p.net_balance >= 0 ? s.green : s.red]}>{p.net_balance >= 0 ? `Gets back $${p.net_balance.toFixed(2)}` : `Owes $${Math.abs(p.net_balance).toFixed(2)}`}</Text></View>))}
            <Text style={s.sectionLabel}>Settle Up</Text>
            {balances.balances.length === 0 ? <EmptyState icon="✅" title="All settled up!" /> :
              balances.balances.map((b, i) => (<View key={i} style={s.balanceCard}><View style={s.flex}><Text style={{ fontSize: 13, color: '#374151' }}><Text style={{ fontWeight: '700' }}>{b.from_name}</Text> owes <Text style={{ fontWeight: '700' }}>{b.to_name}</Text></Text><Text style={{ fontSize: 16, fontWeight: '700', color: '#EF4444', marginTop: 2 }}>${b.amount.toFixed(2)}</Text></View><TouchableOpacity style={s.settleBtn} onPress={() => handleSettle(b.from_user_id, b.to_user_id, b.amount)}><Text style={s.settleText}>Settle</Text></TouchableOpacity></View>))}
          </>)}
        </ScrollView>
      )}

      {tab === 'activity' && (
        <FlatList data={settlements} keyExtractor={x => x.id} contentContainerStyle={s.content}
          renderItem={({ item }) => (<View style={s.settlementCard}><View style={s.flex}><Text style={{ fontSize: 13, color: '#374151' }}><Text style={{ fontWeight: '700' }}>{item.from_first_name} {item.from_last_name}</Text> paid <Text style={{ fontWeight: '700' }}>{item.to_first_name} {item.to_last_name}</Text></Text></View><View style={{ alignItems: 'flex-end' }}><Text style={{ fontSize: 15, fontWeight: '700', color: '#22C55E' }}>${item.amount.toFixed(2)}</Text><Text style={{ fontSize: 10, color: '#9CA3AF' }}>{new Date(item.created_at).toLocaleDateString()}</Text></View></View>)}
          ListEmptyComponent={<EmptyState icon="🤝" title="No settlements yet" />} />
      )}
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#FAFAFA' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingTop: 12, paddingBottom: 8 },
  headerTitle: { fontSize: 22, fontWeight: '800', color: '#1F2937' },
  addBtn: { backgroundColor: '#EC4899', paddingHorizontal: 16, paddingVertical: 10, borderRadius: 12 },
  addText: { color: '#FFF', fontWeight: '700', fontSize: 13 },
  tabs: { flexDirection: 'row', marginHorizontal: 16, backgroundColor: '#FFF', borderRadius: 12, padding: 4, borderWidth: 1, borderColor: '#F3F4F6', marginBottom: 8 },
  tab: { flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: 8 },
  tabActive: { backgroundColor: '#FDF2F8' },
  tabText: { fontSize: 13, fontWeight: '600', color: '#9CA3AF' },
  tabTextActive: { color: '#EC4899' },
  content: { paddingHorizontal: 16, paddingBottom: 40 },
  flex: { flex: 1 },
  formRow: { flexDirection: 'row', gap: 10 },
  formCard: { backgroundColor: '#FFF', borderRadius: 16, padding: 16, marginBottom: 16, borderWidth: 1, borderColor: '#F3F4F6' },
  formTitle: { fontSize: 17, fontWeight: '700', color: '#1F2937', marginBottom: 4 },
  label: { fontSize: 13, fontWeight: '600', color: '#374151', marginBottom: 6, marginTop: 12 },
  input: { backgroundColor: '#F9FAFB', borderWidth: 1.5, borderColor: '#E5E7EB', borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12, fontSize: 14, color: '#1F2937' },
  chipRow: { flexDirection: 'row', gap: 6, paddingBottom: 4 },
  chip: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10, borderWidth: 1.5, borderColor: '#E5E7EB', backgroundColor: '#FFF' },
  chipActive: { borderColor: '#EC4899', backgroundColor: '#FDF2F8' },
  splitRow: { flexDirection: 'row', gap: 8 },
  splitBtn: { flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: 10, backgroundColor: '#F3F4F6' },
  splitBtnActive: { backgroundColor: '#EC4899' },
  splitText: { fontSize: 13, fontWeight: '600', color: '#6B7280' },
  memberRow: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 4 },
  memberName: { fontSize: 14, color: '#1F2937' },
  shareHint: { fontSize: 12, color: '#6B7280', width: 60, textAlign: 'right' },
  shareInput: { width: 65, borderWidth: 1, borderColor: '#E5E7EB', borderRadius: 8, paddingHorizontal: 8, paddingVertical: 5, fontSize: 13, textAlign: 'right' },
  pctWrap: { flexDirection: 'row', alignItems: 'center' },
  validText: { fontSize: 12, marginTop: 4 },
  validOk: { color: '#22C55E' },
  validErr: { color: '#EF4444' },
  submitBtn: { backgroundColor: '#EC4899', borderRadius: 14, paddingVertical: 14, alignItems: 'center', marginTop: 16 },
  submitText: { color: '#FFF', fontWeight: '700', fontSize: 15 },
  expCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF', borderRadius: 14, padding: 14, marginBottom: 8, borderWidth: 1, borderColor: '#F3F4F6', gap: 10 },
  expIcon: { width: 40, height: 40, borderRadius: 12, backgroundColor: '#FDF2F8', justifyContent: 'center', alignItems: 'center' },
  expTitle: { fontSize: 15, fontWeight: '600', color: '#1F2937' },
  expMeta: { fontSize: 11, color: '#9CA3AF', marginTop: 2 },
  expAmount: { fontSize: 16, fontWeight: '700', color: '#1F2937' },
  expSplit: { fontSize: 10, color: '#9CA3AF', marginTop: 2 },
  totalCard: { backgroundColor: '#EC4899', borderRadius: 16, padding: 20, marginBottom: 16 },
  totalLabel: { color: '#FFF', fontSize: 13, opacity: 0.8 },
  totalAmount: { color: '#FFF', fontSize: 28, fontWeight: '800', marginTop: 4 },
  personCard: { backgroundColor: '#FFF', borderRadius: 14, padding: 14, marginBottom: 8, borderWidth: 1, borderColor: '#F3F4F6' },
  personName: { fontSize: 14, fontWeight: '600', color: '#1F2937' },
  personMeta: { fontSize: 11, color: '#9CA3AF', marginTop: 4 },
  personNet: { fontSize: 13, fontWeight: '700', marginTop: 4 },
  green: { color: '#22C55E' },
  red: { color: '#EF4444' },
  sectionLabel: { fontSize: 13, fontWeight: '700', color: '#6B7280', marginTop: 16, marginBottom: 8, textTransform: 'uppercase', letterSpacing: 0.5 },
  balanceCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF', borderRadius: 14, padding: 14, marginBottom: 8, borderWidth: 1, borderColor: '#F3F4F6' },
  settleBtn: { backgroundColor: '#22C55E', paddingHorizontal: 16, paddingVertical: 10, borderRadius: 10 },
  settleText: { color: '#FFF', fontWeight: '700', fontSize: 12 },
  settlementCard: { flexDirection: 'row', backgroundColor: '#FFF', borderRadius: 14, padding: 14, marginBottom: 8, borderWidth: 1, borderColor: '#F3F4F6' },
});
