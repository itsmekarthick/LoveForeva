import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { colors, shadow, radius, sp } from '../../src/theme';

export default function WelcomeScreen() {
  const router = useRouter();

  return (
    <View style={s.container}>
      <View style={s.top}>
        <View style={s.logoBg}><Text style={s.logoEmoji}>💕</Text></View>
        <Text style={s.title}>LoveForeva</Text>
        <Text style={s.subtitle}>Plan, share, and celebrate{'\n'}life's best moments together</Text>

        <View style={s.features}>
          {[
            { icon: '📸', text: 'Shared memories' },
            { icon: '🗺️', text: 'AI trip planner' },
            { icon: '💰', text: 'Split expenses' },
          ].map((f, i) => (
            <View key={i} style={s.featureChip}>
              <Text style={s.featureIcon}>{f.icon}</Text>
              <Text style={s.featureText}>{f.text}</Text>
            </View>
          ))}
        </View>
      </View>

      <View style={s.bottom}>
        <TouchableOpacity style={s.primaryBtn} onPress={() => router.push('/(auth)/signup')} activeOpacity={0.85}>
          <Text style={s.primaryText}>Get Started</Text>
        </TouchableOpacity>

        <TouchableOpacity style={s.secondaryBtn} onPress={() => router.push('/(auth)/login')} activeOpacity={0.7}>
          <Text style={s.secondaryText}>I already have an account</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFFBFC', justifyContent: 'space-between', paddingHorizontal: sp.xxl, paddingTop: 100, paddingBottom: 50 },
  top: { alignItems: 'center' },
  logoBg: { width: 90, height: 90, borderRadius: 28, backgroundColor: colors.primaryLight, justifyContent: 'center', alignItems: 'center', marginBottom: sp.xl, ...shadow.pink },
  logoEmoji: { fontSize: 44 },
  title: { fontSize: 34, fontWeight: '800', color: colors.text, letterSpacing: -1 },
  subtitle: { fontSize: 16, color: colors.textSecondary, textAlign: 'center', marginTop: sp.md, lineHeight: 24 },
  features: { flexDirection: 'row', gap: sp.sm, marginTop: sp.xxl },
  featureChip: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: colors.surface, paddingHorizontal: 14, paddingVertical: 10, borderRadius: radius.full, ...shadow.sm },
  featureIcon: { fontSize: 16 },
  featureText: { fontSize: 12, fontWeight: '600', color: colors.textSecondary },
  bottom: { gap: 14 },
  primaryBtn: { backgroundColor: colors.primary, borderRadius: radius.md, paddingVertical: 17, alignItems: 'center', ...shadow.pink },
  primaryText: { color: '#FFF', fontSize: 17, fontWeight: '700' },
  secondaryBtn: { paddingVertical: 17, alignItems: 'center', borderRadius: radius.md, backgroundColor: colors.primaryLight },
  secondaryText: { color: colors.primary, fontSize: 16, fontWeight: '600' },
});
