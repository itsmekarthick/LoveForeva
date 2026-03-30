import React from 'react';
import { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, KeyboardAvoidingView, Platform, ScrollView, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from '../../src/redux/store';
import { signUp, clearError } from '../../src/redux/slices/authSlice';
import { colors, shadow, radius, sp, common } from '../../src/theme';

export default function SignupScreen() {
  const router = useRouter();
  const dispatch = useDispatch<AppDispatch>();
  const { isLoading, error } = useSelector((s: RootState) => s.auth);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);

  const handleSignup = async () => {
    if (!email || !password || password.length < 8) return;
    dispatch(clearError());
    const result = await dispatch(signUp({ email, password, firstName, lastName }));
    if (signUp.fulfilled.match(result)) router.replace('/(tabs)');
  };

  const pwStrength = password.length === 0 ? 0 : password.length < 8 ? 1 : password.length < 12 ? 2 : 3;
  const pwColors = ['#E5E7EB', '#EF4444', '#F59E0B', '#10B981'];
  const pwLabels = ['', 'Weak', 'Good', 'Strong'];

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: '#FFFBFC' }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView contentContainerStyle={s.container} keyboardShouldPersistTaps="handled">
        <View style={s.header}>
          <View style={s.logoBg}><Text style={{ fontSize: 32 }}>💕</Text></View>
          <Text style={s.title}>Create Account</Text>
          <Text style={s.subtitle}>Join LoveForeva today</Text>
        </View>

        {error && (
          <View style={s.errorBox}><Text style={s.errorText}>{typeof error === 'string' ? error : 'Signup failed'}</Text></View>
        )}

        <View style={s.formCard}>
          <View style={s.row}>
            <View style={s.flex}>
              <Text style={s.label}>First Name</Text>
              <TextInput style={common.input} value={firstName} onChangeText={setFirstName} placeholder="John" placeholderTextColor={colors.textLight} />
            </View>
            <View style={s.flex}>
              <Text style={s.label}>Last Name</Text>
              <TextInput style={common.input} value={lastName} onChangeText={setLastName} placeholder="Doe" placeholderTextColor={colors.textLight} />
            </View>
          </View>

          <Text style={s.label}>Email</Text>
          <TextInput style={common.input} value={email} onChangeText={setEmail} placeholder="you@example.com" placeholderTextColor={colors.textLight}
            keyboardType="email-address" autoCapitalize="none" autoCorrect={false} />

          <Text style={s.label}>Password</Text>
          <View>
            <TextInput style={common.input} value={password} onChangeText={setPassword}
              placeholder="Min 8 characters" placeholderTextColor={colors.textLight} secureTextEntry={!showPw} />
            <TouchableOpacity onPress={() => setShowPw(!showPw)} style={s.showBtn}>
              <Text style={s.showText}>{showPw ? 'Hide' : 'Show'}</Text>
            </TouchableOpacity>
          </View>
          {password.length > 0 && (
            <View style={s.pwStrength}>
              <View style={s.pwBar}>
                {[1, 2, 3].map(i => (
                  <View key={i} style={[s.pwSegment, { backgroundColor: i <= pwStrength ? pwColors[pwStrength] : '#E5E7EB' }]} />
                ))}
              </View>
              <Text style={[s.pwLabel, { color: pwColors[pwStrength] }]}>{pwLabels[pwStrength]}</Text>
            </View>
          )}

          <TouchableOpacity style={[common.btnPrimary, { marginTop: sp.lg }]} onPress={handleSignup} disabled={isLoading} activeOpacity={0.85}>
            {isLoading ? <ActivityIndicator color="#FFF" /> : <Text style={common.btnPrimaryText}>Create Account</Text>}
          </TouchableOpacity>
        </View>

        <TouchableOpacity onPress={() => router.push('/(auth)/login')} style={s.linkBtn}>
          <Text style={s.linkText}>Already have an account? <Text style={s.linkBold}>Sign in</Text></Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  container: { flexGrow: 1, paddingHorizontal: sp.xxl, paddingTop: 50, paddingBottom: 40 },
  header: { alignItems: 'center', marginBottom: sp.xxl },
  logoBg: { width: 64, height: 64, borderRadius: 20, backgroundColor: colors.primaryLight, justifyContent: 'center', alignItems: 'center', marginBottom: sp.lg, ...shadow.pink },
  title: { fontSize: 28, fontWeight: '800', color: colors.text, letterSpacing: -0.5 },
  subtitle: { fontSize: 15, color: colors.textMuted, marginTop: sp.xs },
  formCard: { backgroundColor: colors.surface, borderRadius: radius.xl, padding: sp.xl, gap: sp.md, ...shadow.md },
  row: { flexDirection: 'row', gap: sp.md },
  flex: { flex: 1 },
  label: { fontSize: 13, fontWeight: '600', color: colors.textSecondary, marginTop: sp.sm },
  showBtn: { position: 'absolute', right: 16, top: 14 },
  showText: { color: colors.primary, fontWeight: '600', fontSize: 13 },
  pwStrength: { flexDirection: 'row', alignItems: 'center', gap: sp.sm, marginTop: 4 },
  pwBar: { flexDirection: 'row', flex: 1, gap: 4 },
  pwSegment: { flex: 1, height: 4, borderRadius: 2 },
  pwLabel: { fontSize: 11, fontWeight: '600' },
  errorBox: { backgroundColor: colors.dangerBg, borderRadius: radius.md, padding: sp.md, marginBottom: sp.lg },
  errorText: { color: colors.danger, fontSize: 13, fontWeight: '500' },
  linkBtn: { marginTop: sp.xxl, alignItems: 'center' },
  linkText: { color: colors.textMuted, fontSize: 14 },
  linkBold: { color: colors.primary, fontWeight: '700' },
});
