import React from 'react';
import { useEffect, useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, StyleSheet, SafeAreaView, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from '../../src/redux/store';
import { logout } from '../../src/redux/slices/authSlice';
import { apiClient } from '../../src/services/api';
import Avatar from '../../src/components/Avatar';

export default function ProfileScreen() {
  const router = useRouter();
  const dispatch = useDispatch<AppDispatch>();
  const user = useSelector((s: RootState) => s.user.current);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [bio, setBio] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (user) { setFirstName(user.first_name || ''); setLastName(user.last_name || ''); setBio((user as any).bio || ''); }
  }, [user]);

  const handleSave = async () => {
    setSaving(true);
    try { await apiClient.updateUser({ first_name: firstName, last_name: lastName, bio }); } catch (e) { console.error(e); }
    setSaving(false);
  };

  const handleLogout = () => {
    Alert.alert('Sign Out', 'Are you sure?', [
      { text: 'Cancel' },
      { text: 'Sign Out', style: 'destructive', onPress: async () => { await dispatch(logout()); router.replace('/(auth)/welcome'); } },
    ]);
  };

  return (
    <SafeAreaView style={s.safe}>
      <ScrollView contentContainerStyle={s.scroll}>
        <View style={s.header}>
          <Text style={s.title}>Profile</Text>
        </View>

        <View style={s.avatarWrap}>
          <Avatar name={user?.first_name || '?'} size={80} />
          <Text style={s.name}>{user?.first_name} {user?.last_name}</Text>
          <Text style={s.email}>{user?.email}</Text>
        </View>

        <View style={s.form}>
          <Text style={s.label}>First Name</Text>
          <TextInput style={s.input} value={firstName} onChangeText={setFirstName} />
          <Text style={s.label}>Last Name</Text>
          <TextInput style={s.input} value={lastName} onChangeText={setLastName} />
          <Text style={s.label}>Bio</Text>
          <TextInput style={[s.input, s.textArea]} value={bio} onChangeText={setBio} multiline numberOfLines={3} />
          <TouchableOpacity style={s.saveBtn} onPress={handleSave} disabled={saving}>
            <Text style={s.saveText}>{saving ? 'Saving...' : 'Save Changes'}</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity style={s.logoutBtn} onPress={handleLogout}>
          <Text style={s.logoutText}>Sign Out</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#FAFAFA' },
  scroll: { paddingBottom: 40 },
  header: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 8 },
  title: { fontSize: 24, fontWeight: '800', color: '#1F2937' },
  avatarWrap: { alignItems: 'center', paddingVertical: 24 },
  name: { fontSize: 20, fontWeight: '700', color: '#1F2937', marginTop: 12 },
  email: { fontSize: 14, color: '#6B7280', marginTop: 4 },
  form: { paddingHorizontal: 20, gap: 8 },
  label: { fontSize: 13, fontWeight: '600', color: '#374151', marginTop: 4 },
  input: { backgroundColor: '#FFF', borderWidth: 2, borderColor: '#E5E7EB', borderRadius: 12, paddingHorizontal: 16, paddingVertical: 12, fontSize: 15, color: '#1F2937' },
  textArea: { height: 80, textAlignVertical: 'top' },
  saveBtn: { backgroundColor: '#EC4899', borderRadius: 12, paddingVertical: 14, alignItems: 'center', marginTop: 8 },
  saveText: { color: '#FFF', fontWeight: '700', fontSize: 15 },
  logoutBtn: { marginHorizontal: 20, marginTop: 32, backgroundColor: '#FEF2F2', borderRadius: 12, padding: 14, alignItems: 'center', borderWidth: 1, borderColor: '#FECACA' },
  logoutText: { color: '#EF4444', fontWeight: '700', fontSize: 15 },
});
