import React from 'react';
import { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, KeyboardAvoidingView, Platform, ScrollView, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from '../../src/redux/store';
import { signUp, clearError } from '../../src/redux/slices/authSlice';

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
    if (signUp.fulfilled.match(result)) {
      router.replace('/(tabs)');
    }
  };

  return (
    <KeyboardAvoidingView style={s.flex} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView contentContainerStyle={s.container} keyboardShouldPersistTaps="handled">
        <View style={s.header}>
          <Text style={s.emoji}>💕</Text>
          <Text style={s.title}>Create Account</Text>
          <Text style={s.subtitle}>Join LoveForeva today</Text>
        </View>

        {error && (
          <View style={s.errorBox}>
            <Text style={s.errorText}>{typeof error === 'string' ? error : 'Signup failed'}</Text>
          </View>
        )}

        <View style={s.form}>
          <View style={s.row}>
            <View style={s.flex}>
              <Text style={s.label}>First Name</Text>
              <TextInput style={s.input} value={firstName} onChangeText={setFirstName} placeholder="John" />
            </View>
            <View style={s.flex}>
              <Text style={s.label}>Last Name</Text>
              <TextInput style={s.input} value={lastName} onChangeText={setLastName} placeholder="Doe" />
            </View>
          </View>

          <Text style={s.label}>Email</Text>
          <TextInput style={s.input} value={email} onChangeText={setEmail} placeholder="you@example.com"
            keyboardType="email-address" autoCapitalize="none" autoCorrect={false} />

          <Text style={s.label}>Password</Text>
          <View>
            <TextInput style={s.input} value={password} onChangeText={setPassword}
              placeholder="Min 8 characters" secureTextEntry={!showPw} />
            <TouchableOpacity onPress={() => setShowPw(!showPw)} style={s.showBtn}>
              <Text style={s.showText}>{showPw ? 'Hide' : 'Show'}</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity style={s.primaryBtn} onPress={handleSignup} disabled={isLoading}>
            {isLoading ? <ActivityIndicator color="#FFF" /> : <Text style={s.primaryText}>Create Account</Text>}
          </TouchableOpacity>

          <TouchableOpacity onPress={() => router.push('/(auth)/login')}>
            <Text style={s.linkText}>Already have an account? <Text style={s.linkBold}>Sign in</Text></Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  flex: { flex: 1 },
  container: { flexGrow: 1, backgroundColor: '#FFF5F7', paddingHorizontal: 32, paddingTop: 60, paddingBottom: 40 },
  header: { alignItems: 'center', marginBottom: 32 },
  emoji: { fontSize: 48, marginBottom: 12 },
  title: { fontSize: 28, fontWeight: '800', color: '#1F2937' },
  subtitle: { fontSize: 14, color: '#6B7280', marginTop: 4 },
  form: { gap: 12 },
  row: { flexDirection: 'row', gap: 12 },
  label: { fontSize: 14, fontWeight: '600', color: '#374151', marginBottom: 4 },
  input: { backgroundColor: '#FFF', borderWidth: 2, borderColor: '#E5E7EB', borderRadius: 12, paddingHorizontal: 16, paddingVertical: 14, fontSize: 15, color: '#1F2937' },
  showBtn: { position: 'absolute', right: 16, top: 14 },
  showText: { color: '#EC4899', fontWeight: '600', fontSize: 13 },
  primaryBtn: { backgroundColor: '#EC4899', borderRadius: 12, paddingVertical: 16, alignItems: 'center', marginTop: 8 },
  primaryText: { color: '#FFF', fontSize: 16, fontWeight: '700' },
  linkText: { textAlign: 'center', color: '#6B7280', marginTop: 16, fontSize: 14 },
  linkBold: { color: '#EC4899', fontWeight: '600' },
  errorBox: { backgroundColor: '#FEF2F2', borderWidth: 1, borderColor: '#FECACA', borderRadius: 12, padding: 12, marginBottom: 8 },
  errorText: { color: '#DC2626', fontSize: 13 },
});
