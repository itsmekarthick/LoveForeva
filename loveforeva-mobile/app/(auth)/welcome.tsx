import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';

export default function WelcomeScreen() {
  const router = useRouter();

  return (
    <View style={s.container}>
      <View style={s.top}>
        <Text style={s.emoji}>💕</Text>
        <Text style={s.title}>LoveForeva</Text>
        <Text style={s.subtitle}>Plan, share, and celebrate{'\n'}life's best moments together</Text>
      </View>

      <View style={s.bottom}>
        <TouchableOpacity style={s.primaryBtn} onPress={() => router.push('/(auth)/signup')}>
          <View style={s.gradient}>
            <Text style={s.primaryText}>Get Started</Text>
          </View>
        </TouchableOpacity>

        <TouchableOpacity style={s.secondaryBtn} onPress={() => router.push('/(auth)/login')}>
          <Text style={s.secondaryText}>I already have an account</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFF5F7', justifyContent: 'space-between', paddingHorizontal: 32, paddingTop: 120, paddingBottom: 60 },
  top: { alignItems: 'center' },
  emoji: { fontSize: 72, marginBottom: 16 },
  title: { fontSize: 36, fontWeight: '800', color: '#1F2937' },
  subtitle: { fontSize: 16, color: '#6B7280', textAlign: 'center', marginTop: 12, lineHeight: 24 },
  bottom: { gap: 12 },
  primaryBtn: { borderRadius: 16, overflow: 'hidden' },
  gradient: { paddingVertical: 16, alignItems: 'center', borderRadius: 16, backgroundColor: '#EC4899' },
  primaryText: { color: '#FFF', fontSize: 16, fontWeight: '700' },
  secondaryBtn: { paddingVertical: 16, alignItems: 'center', borderRadius: 16, borderWidth: 2, borderColor: '#F9A8D4' },
  secondaryText: { color: '#EC4899', fontSize: 16, fontWeight: '600' },
});
