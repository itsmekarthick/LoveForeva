import React from 'react';
import { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, KeyboardAvoidingView, Platform, ScrollView, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from '../../src/redux/store';
import { signIn, clearError } from '../../src/redux/slices/authSlice';
import { colors, shadow, radius, sp, common } from '../../src/theme';

export default function LoginScreen() {
  const router = useRouter();
  const dispatch = useDispatch<AppDispatch>();
  const { isLoading, error } = useSelector((s: RootState) => s.auth);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);

  const handleLogin = async () => {
    if (!email || !password) return;
    dispatch(clearError());
    const result = await dispatch(signIn({ email, password }));
    if (signIn.fulfilled.match(result)) router.replace('/(tabs)');
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: '#FFFBFC' }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView contentContainerStyle={s.container} keyboardShouldPersistTaps="handled">
        <View style={s.header}>
          <View style={s.logoBg}><Text style={{ fontSize: 32 }}>💕</Text></View>
          <Text style={s.title}>Welcome Back</Text>
          <Text style={s.subtitle}>Sign in to continue</Text>
        </View>

        {error && (
          <View style={s.errorBox}><Text style={s.errorText}>{typeof error === 'string' ? error : 'Login failed'}</Text></View>
        )}

        <View style={s.formCard}>
          <Text style={s.label}>Email</Text>
          <TextInput style={common.input} value={email} onChangeText={setEmail} placeholder="you@example.com" placeholderTextColor={colors.textLight}
            keyboardType="email-address" autoCapitalize="none" autoCorrect={false} />

          <Text style={s.label}>Password</Text>
          <View>
            <TextInput style={common.input} value={password} onChangeText={setPassword}
              placeholder="Enter your password" placeholderTextColor={colors.textLight} secureTextEntry={!showPw} />
            <TouchableOpacity onPress={() => setShowPw(!showPw)} style={s.showBtn}>
              <Text style={s.showText}>{showPw ? 'Hide' : 'Show'}</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity style={[common.btnPrimary, { marginTop: sp.xl }]} onPress={handleLogin} disabled={isLoading} activeOpacity={0.85}>
            {isLoading ? <ActivityIndicator color="#FFF" /> : <Text style={common.btnPrimaryText}>Sign In</Text>}
          </TouchableOpacity>
        </View>

        <TouchableOpacity onPress={() => router.push('/(auth)/signup')} style={s.linkBtn}>
          <Text style={s.linkText}>Don't have an account? <Text style={s.linkBold}>Sign up</Text></Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  container: { flexGrow: 1, paddingHorizontal: sp.xxl, paddingTop: 70, paddingBottom: 40 },
  header: { alignItems: 'center', marginBottom: sp.xxxl },
  logoBg: { width: 64, height: 64, borderRadius: 20, backgroundColor: colors.primaryLight, justifyContent: 'center', alignItems: 'center', marginBottom: sp.lg, ...shadow.pink },
  title: { fontSize: 28, fontWeight: '800', color: colors.text, letterSpacing: -0.5 },
  subtitle: { fontSize: 15, color: colors.textMuted, marginTop: sp.xs },
  formCard: { backgroundColor: colors.surface, borderRadius: radius.xl, padding: sp.xl, gap: sp.md, ...shadow.md },
  label: { fontSize: 13, fontWeight: '600', color: colors.textSecondary, marginTop: sp.sm },
  showBtn: { position: 'absolute', right: 16, top: 14 },
  showText: { color: colors.primary, fontWeight: '600', fontSize: 13 },
  errorBox: { backgroundColor: colors.dangerBg, borderRadius: radius.md, padding: sp.md, marginBottom: sp.lg },
  errorText: { color: colors.danger, fontSize: 13, fontWeight: '500' },
  linkBtn: { marginTop: sp.xxl, alignItems: 'center' },
  linkText: { color: colors.textMuted, fontSize: 14 },
  linkBold: { color: colors.primary, fontWeight: '700' },
});
