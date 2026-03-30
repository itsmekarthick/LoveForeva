import React from 'react';
import { useEffect, useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, StyleSheet, SafeAreaView, Alert, Switch } from 'react-native';
import { useRouter } from 'expo-router';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from '../../src/redux/store';
import { logout } from '../../src/redux/slices/authSlice';
import { fetchCurrentUser, updateCurrentUser } from '../../src/redux/slices/userSlice';
import Avatar from '../../src/components/Avatar';

type ProfileTab = 'profile' | 'security' | 'notifications' | 'privacy';

export default function ProfileScreen() {
  const router = useRouter();
  const dispatch = useDispatch<AppDispatch>();
  const user = useSelector((s: RootState) => s.user.current);
  const [tab, setTab] = useState<ProfileTab>('profile');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [bio, setBio] = useState('');
  const [saving, setSaving] = useState(false);
  const [currentPw, setCurrentPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [pushEnabled, setPushEnabled] = useState(true);
  const [emailEnabled, setEmailEnabled] = useState(true);
  const [profilePublic, setProfilePublic] = useState(true);

  useEffect(() => { dispatch(fetchCurrentUser()); }, [dispatch]);
  useEffect(() => {
    if (user) { setFirstName(user.first_name || ''); setLastName(user.last_name || ''); setBio(user.bio || ''); }
  }, [user]);

  const handleSave = async () => {
    setSaving(true);
    await dispatch(updateCurrentUser({ first_name: firstName, last_name: lastName, bio }));
    setSaving(false);
    Alert.alert('Saved', 'Profile updated successfully');
  };

  const handleLogout = () => {
    Alert.alert('Sign Out', 'Are you sure?', [
      { text: 'Cancel' },
      { text: 'Sign Out', style: 'destructive', onPress: async () => { await dispatch(logout()); router.replace('/(auth)/welcome'); } },
    ]);
  };

  const TABS: { key: ProfileTab; label: string }[] = [
    { key: 'profile', label: 'Profile' },
    { key: 'security', label: 'Security' },
    { key: 'notifications', label: 'Alerts' },
    { key: 'privacy', label: 'Privacy' },
  ];

  return (
    <SafeAreaView style={s.safe}>
      <ScrollView contentContainerStyle={s.scroll} keyboardShouldPersistTaps="handled">
        <View style={s.header}><Text style={s.headerTitle}>Profile</Text></View>

        {/* Avatar */}
        <View style={s.avatarWrap}>
          <Avatar name={user?.first_name || '?'} size={80} />
          <Text style={s.userName}>{user?.first_name} {user?.last_name}</Text>
          <Text style={s.userEmail}>{user?.email}</Text>
        </View>

        {/* Quick Actions */}
        <View style={s.quickActions}>
          <TouchableOpacity style={s.quickBtn} onPress={() => router.push('/timeline' as any)}><Text style={s.quickIcon}>📸</Text><Text style={s.quickLabel}>Timeline</Text></TouchableOpacity>
          <TouchableOpacity style={s.quickBtn} onPress={() => router.push('/gifts' as any)}><Text style={s.quickIcon}>🎁</Text><Text style={s.quickLabel}>Gifts</Text></TouchableOpacity>
          <TouchableOpacity style={s.quickBtn} onPress={() => router.push('/itinerary' as any)}><Text style={s.quickIcon}>🗺️</Text><Text style={s.quickLabel}>Itinerary</Text></TouchableOpacity>
          <TouchableOpacity style={s.quickBtn} onPress={() => router.push('/gallery' as any)}><Text style={s.quickIcon}>🖼️</Text><Text style={s.quickLabel}>Gallery</Text></TouchableOpacity>
        </View>

        {/* Tabs */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={s.tabsScroll}>
          <View style={s.tabs}>
            {TABS.map(t => (
              <TouchableOpacity key={t.key} style={[s.tab, tab === t.key && s.tabActive]} onPress={() => setTab(t.key)}>
                <Text style={[s.tabText, tab === t.key && s.tabTextActive]}>{t.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </ScrollView>

        {/* Profile Tab */}
        {tab === 'profile' && (
          <View style={s.card}>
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
        )}

        {/* Security Tab */}
        {tab === 'security' && (
          <View style={s.card}>
            <Text style={s.label}>Current Password</Text>
            <TextInput style={s.input} value={currentPw} onChangeText={setCurrentPw} secureTextEntry placeholder="Enter current password" />
            <Text style={s.label}>New Password</Text>
            <TextInput style={s.input} value={newPw} onChangeText={setNewPw} secureTextEntry placeholder="Enter new password (min 8 chars)" />
            <TouchableOpacity style={s.saveBtn} onPress={() => Alert.alert('Info', 'Password change coming soon')}><Text style={s.saveText}>Change Password</Text></TouchableOpacity>
          </View>
        )}

        {/* Notifications Tab */}
        {tab === 'notifications' && (
          <View style={s.card}>
            <View style={s.settingRow}><View style={s.flex}><Text style={s.settingTitle}>Push Notifications</Text><Text style={s.settingDesc}>Get notified about activity</Text></View>
              <Switch value={pushEnabled} onValueChange={setPushEnabled} trackColor={{ true: '#F9A8D4' }} thumbColor={pushEnabled ? '#EC4899' : '#CCC'} /></View>
            <View style={s.divider} />
            <View style={s.settingRow}><View style={s.flex}><Text style={s.settingTitle}>Email Notifications</Text><Text style={s.settingDesc}>Receive email updates</Text></View>
              <Switch value={emailEnabled} onValueChange={setEmailEnabled} trackColor={{ true: '#F9A8D4' }} thumbColor={emailEnabled ? '#EC4899' : '#CCC'} /></View>
          </View>
        )}

        {/* Privacy Tab */}
        {tab === 'privacy' && (
          <View style={s.card}>
            <View style={s.settingRow}><View style={s.flex}><Text style={s.settingTitle}>Public Profile</Text><Text style={s.settingDesc}>Others can see your profile</Text></View>
              <Switch value={profilePublic} onValueChange={setProfilePublic} trackColor={{ true: '#F9A8D4' }} thumbColor={profilePublic ? '#EC4899' : '#CCC'} /></View>
          </View>
        )}

        {/* Logout */}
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
  header: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 4 },
  headerTitle: { fontSize: 24, fontWeight: '800', color: '#1F2937' },
  avatarWrap: { alignItems: 'center', paddingVertical: 20 },
  userName: { fontSize: 20, fontWeight: '700', color: '#1F2937', marginTop: 12 },
  userEmail: { fontSize: 14, color: '#6B7280', marginTop: 4 },
  quickActions: { flexDirection: 'row', justifyContent: 'center', gap: 12, paddingHorizontal: 20, marginBottom: 16 },
  quickBtn: { alignItems: 'center', backgroundColor: '#FFF', borderRadius: 14, padding: 12, width: 72, borderWidth: 1, borderColor: '#F3F4F6' },
  quickIcon: { fontSize: 22 },
  quickLabel: { fontSize: 10, fontWeight: '600', color: '#6B7280', marginTop: 4 },
  tabsScroll: { paddingHorizontal: 16, marginBottom: 12 },
  tabs: { flexDirection: 'row', backgroundColor: '#FFF', borderRadius: 12, padding: 4, borderWidth: 1, borderColor: '#F3F4F6' },
  tab: { paddingHorizontal: 16, paddingVertical: 10, borderRadius: 8 },
  tabActive: { backgroundColor: '#FDF2F8' },
  tabText: { fontSize: 13, fontWeight: '600', color: '#9CA3AF' },
  tabTextActive: { color: '#EC4899' },
  card: { marginHorizontal: 16, backgroundColor: '#FFF', borderRadius: 16, padding: 16, borderWidth: 1, borderColor: '#F3F4F6' },
  label: { fontSize: 13, fontWeight: '600', color: '#374151', marginBottom: 6, marginTop: 12 },
  input: { backgroundColor: '#F9FAFB', borderWidth: 1.5, borderColor: '#E5E7EB', borderRadius: 12, paddingHorizontal: 16, paddingVertical: 12, fontSize: 15, color: '#1F2937' },
  textArea: { height: 80, textAlignVertical: 'top' },
  saveBtn: { backgroundColor: '#EC4899', borderRadius: 12, paddingVertical: 14, alignItems: 'center', marginTop: 16 },
  saveText: { color: '#FFF', fontWeight: '700', fontSize: 15 },
  flex: { flex: 1 },
  settingRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12 },
  settingTitle: { fontSize: 15, fontWeight: '600', color: '#1F2937' },
  settingDesc: { fontSize: 12, color: '#9CA3AF', marginTop: 2 },
  divider: { height: 1, backgroundColor: '#F3F4F6' },
  logoutBtn: { marginHorizontal: 16, marginTop: 24, backgroundColor: '#FEF2F2', borderRadius: 14, padding: 16, alignItems: 'center', borderWidth: 1, borderColor: '#FECACA' },
  logoutText: { color: '#EF4444', fontWeight: '700', fontSize: 15 },
});
