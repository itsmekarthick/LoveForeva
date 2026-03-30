import React from 'react';
import { useEffect, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, TextInput, ScrollView, StyleSheet, SafeAreaView, Alert } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from '../../../../src/redux/store';
import { fetchGroup, fetchMembers } from '../../../../src/redux/slices/groupsSlice';
import { fetchExpenses, createExpense, deleteExpense, fetchBalances, createSettlement, fetchSettlements, clearExpenses } from '../../../../src/redux/slices/expensesSlice';
import EmptyState from '../../../../src/components/EmptyState';
import LoadingScreen from '../../../../src/components/LoadingScreen';

const CATS = [{ v: 'food', l: '🍽️ Food' }, { v: 'transport', l: '🚗 Transport' }, { v: 'accommodation', l: '🏨 Stay' }, { v: 'entertainment', l: '🎭 Fun' }, { v: 'shopping', l: '🛍️ Shopping' }, { v: 'other', l: '📦 Other' }];
type Tab = 'expenses' | 'balances' | 'activity';

export default function GroupExpensesScreen() {
  const { groupId } = useLocalSearchParams<{ groupId: string }>();
  const dispatch = useDispatch<AppDispatch>();
  const { currentGroup, members } = useSelector((s: RootState) => s.groups);
  const { expenses, balances, settlements, loading, balancesLoading } = useSelector((s: RootState) => s.expenses);
  const currentUserId = useSelector((s: RootState) => s.user.current?.id);
  const [tab, setTab] = useState<Tab>('expenses');
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('food');
  const [paidBy, setPaidBy] = useState('');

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

  useEffect(() => { if (!paidBy && currentUserId) setPaidBy(currentUserId); }, [currentUserId, paidBy]);

  const handleAdd = async () => {
    if (!groupId || !title || !amount || !paidBy) return;
    await dispatch(createExpense({ groupId, data: { title, amount: Number(amount), category, paid_by_user_id: paidBy, split_type: 'equal' } }));
    setShowForm(false); setTitle(''); setAmount('');
  };

  const handleSettle = (fromId: string, toId: string, amt: number) => {
    if (!groupId) return;
    Alert.alert('Settle Up', `${getMemberName(fromId)} pays ${getMemberName(toId)} $${amt.toFixed(2)}?`, [
      { text: 'Cancel' },
      { text: 'Confirm', onPress: async () => { await dispatch(createSettlement({ groupId, data: { from_user_id: fromId, to_user_id: toId, amount: amt } })); dispatch(fetchBalances(groupId)); } },
    ]);
  };

  return (
    <SafeAreaView style={s.safe}>
      <View style={s.header}>
        <Text style={s.title}>Expenses</Text>
        {tab === 'expenses' && (
          <TouchableOpacity style={s.addBtn} onPress={() => setShowForm(!showForm)}>
            <Text style={s.addText}>{showForm ? 'Cancel' : '+ Add'}</Text>
          </TouchableOpacity>
        )}
      </View>

      <View style={s.tabs}>
        {(['expenses', 'balances', 'activity'] as Tab[]).map(t => (
          <TouchableOpacity key={t} style={[s.tab, tab === t && s.tabActive]} onPress={() => setTab(t)}>
            <Text style={[s.tabText, tab === t && s.tabTextActive]}>{t === 'expenses' ? 'Expenses' : t === 'balances' ? 'Balances' : 'Activity'}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {tab === 'expenses' && (
        <ScrollView contentContainerStyle={s.list}>
          {showForm && (
            <View style={s.form}>
              <TextInput style={s.input} value={title} onChangeText={setTitle} placeholder="What for?" />
              <TextInput style={s.input} value={amount} onChangeText={setAmount} placeholder="Amount" keyboardType="decimal-pad" />
              <TouchableOpacity style={s.submitBtn} onPress={handleAdd}><Text style={s.submitText}>Add Expense (Equal Split)</Text></TouchableOpacity>
            </View>
          )}
          {loading ? <LoadingScreen /> : expenses.length === 0 ? <EmptyState icon="💰" title="No expenses yet" subtitle="Add your first expense to start tracking" /> : (
            expenses.map(exp => (
              <View key={exp.id} style={s.expenseCard}>
                <View style={s.expRow}>
                  <View style={s.flex}>
                    <Text style={s.expTitle}>{exp.title}</Text>
                    <Text style={s.expMeta}>Paid by {exp.paid_by_first_name ? `${exp.paid_by_first_name} ${exp.paid_by_last_name}` : getMemberName(exp.paid_by_user_id)}{exp.date ? ` · ${exp.date}` : ''}</Text>
                  </View>
                  <Text style={s.expAmount}>${exp.amount.toFixed(2)}</Text>
                </View>
              </View>
            ))
          )}
        </ScrollView>
      )}

      {tab === 'balances' && (
        <ScrollView contentContainerStyle={s.list}>
          {balancesLoading ? <LoadingScreen /> : !balances ? <Text style={s.noData}>No data</Text> : (
            <>
              <View style={s.totalCard}>
                <Text style={s.totalLabel}>Total Group Spend</Text>
                <Text style={s.totalAmount}>${balances.total_group_spend.toFixed(2)}</Text>
              </View>
              {balances.per_person.map(p => (
                <View key={p.user_id} style={s.personCard}>
                  <Text style={s.personName}>{p.name}</Text>
                  <Text style={s.personMeta}>Paid: ${p.total_paid.toFixed(2)} · Share: ${p.total_owed.toFixed(2)}</Text>
                  <Text style={[s.personNet, p.net_balance >= 0 ? s.green : s.red]}>
                    {p.net_balance >= 0 ? `Gets back $${p.net_balance.toFixed(2)}` : `Owes $${Math.abs(p.net_balance).toFixed(2)}`}
                  </Text>
                </View>
              ))}
              <Text style={s.sectionTitle}>Settle Up</Text>
              {balances.balances.length === 0 ? <EmptyState icon="✅" title="All settled up!" /> : (
                balances.balances.map((b, i) => (
                  <View key={i} style={s.balanceRow}>
                    <View style={s.flex}>
                      <Text style={s.balanceText}><Text style={s.bold}>{b.from_name}</Text> owes <Text style={s.bold}>{b.to_name}</Text></Text>
                      <Text style={s.balanceAmount}>${b.amount.toFixed(2)}</Text>
                    </View>
                    <TouchableOpacity style={s.settleBtn} onPress={() => handleSettle(b.from_user_id, b.to_user_id, b.amount)}>
                      <Text style={s.settleText}>Settle</Text>
                    </TouchableOpacity>
                  </View>
                ))
              )}
            </>
          )}
        </ScrollView>
      )}

      {tab === 'activity' && (
        <FlatList
          data={settlements}
          keyExtractor={s => s.id}
          contentContainerStyle={s.list}
          renderItem={({ item }) => (
            <View style={s.settlementCard}>
              <Text style={s.settlementText}><Text style={s.bold}>{item.from_first_name} {item.from_last_name}</Text> paid <Text style={s.bold}>{item.to_first_name} {item.to_last_name}</Text></Text>
              <Text style={s.settlementAmount}>${item.amount.toFixed(2)}</Text>
            </View>
          )}
          ListEmptyComponent={<EmptyState icon="🤝" title="No settlements yet" />}
        />
      )}
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#FAFAFA' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingTop: 12, paddingBottom: 8 },
  title: { fontSize: 22, fontWeight: '800', color: '#1F2937' },
  addBtn: { backgroundColor: '#EC4899', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 10 },
  addText: { color: '#FFF', fontWeight: '700', fontSize: 12 },
  tabs: { flexDirection: 'row', marginHorizontal: 16, backgroundColor: '#FFF', borderRadius: 10, padding: 3, borderWidth: 1, borderColor: '#F3F4F6', marginBottom: 8 },
  tab: { flex: 1, paddingVertical: 8, alignItems: 'center', borderRadius: 8 },
  tabActive: { backgroundColor: '#FFF', elevation: 1 },
  tabText: { fontSize: 12, fontWeight: '600', color: '#9CA3AF' },
  tabTextActive: { color: '#EC4899' },
  list: { paddingHorizontal: 16, paddingBottom: 20 },
  flex: { flex: 1 },
  form: { backgroundColor: '#FFF', borderRadius: 14, padding: 16, marginBottom: 12, gap: 10, borderWidth: 1, borderColor: '#F3F4F6' },
  input: { borderWidth: 1, borderColor: '#E5E7EB', borderRadius: 10, paddingHorizontal: 14, paddingVertical: 10, fontSize: 14 },
  submitBtn: { backgroundColor: '#EC4899', borderRadius: 10, paddingVertical: 12, alignItems: 'center' },
  submitText: { color: '#FFF', fontWeight: '700', fontSize: 14 },
  expenseCard: { backgroundColor: '#FFF', borderRadius: 14, padding: 14, marginBottom: 8, borderWidth: 1, borderColor: '#F3F4F6' },
  expRow: { flexDirection: 'row', alignItems: 'center' },
  expTitle: { fontSize: 15, fontWeight: '600', color: '#1F2937' },
  expMeta: { fontSize: 11, color: '#9CA3AF', marginTop: 2 },
  expAmount: { fontSize: 16, fontWeight: '700', color: '#1F2937' },
  totalCard: { backgroundColor: '#EC4899', borderRadius: 16, padding: 20, marginBottom: 12 },
  totalLabel: { color: '#FFF', fontSize: 13, opacity: 0.8 },
  totalAmount: { color: '#FFF', fontSize: 28, fontWeight: '800', marginTop: 4 },
  personCard: { backgroundColor: '#FFF', borderRadius: 12, padding: 14, marginBottom: 8, borderWidth: 1, borderColor: '#F3F4F6' },
  personName: { fontSize: 14, fontWeight: '600', color: '#1F2937' },
  personMeta: { fontSize: 11, color: '#9CA3AF', marginTop: 2 },
  personNet: { fontSize: 13, fontWeight: '700', marginTop: 4 },
  green: { color: '#22C55E' },
  red: { color: '#EF4444' },
  sectionTitle: { fontSize: 14, fontWeight: '700', color: '#6B7280', marginTop: 16, marginBottom: 8, textTransform: 'uppercase', letterSpacing: 0.5 },
  balanceRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF', borderRadius: 12, padding: 14, marginBottom: 8, borderWidth: 1, borderColor: '#F3F4F6' },
  balanceText: { fontSize: 13, color: '#374151' },
  balanceAmount: { fontSize: 16, fontWeight: '700', color: '#EF4444', marginTop: 2 },
  bold: { fontWeight: '700' },
  settleBtn: { backgroundColor: '#22C55E', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 10 },
  settleText: { color: '#FFF', fontWeight: '700', fontSize: 12 },
  settlementCard: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#FFF', borderRadius: 12, padding: 14, marginBottom: 8, borderWidth: 1, borderColor: '#F3F4F6' },
  settlementText: { fontSize: 13, color: '#374151', flex: 1 },
  settlementAmount: { fontSize: 15, fontWeight: '700', color: '#22C55E' },
  noData: { textAlign: 'center', color: '#9CA3AF', paddingTop: 40 },
});
