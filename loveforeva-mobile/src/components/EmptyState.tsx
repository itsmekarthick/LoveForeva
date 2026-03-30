import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors, shadow, radius, sp } from '../theme';

interface EmptyStateProps { icon: string; title: string; subtitle?: string; }

export default function EmptyState({ icon, title, subtitle }: EmptyStateProps) {
  return (
    <View style={s.container}>
      <View style={s.iconWrap}><Text style={s.icon}>{icon}</Text></View>
      <Text style={s.title}>{title}</Text>
      {subtitle && <Text style={s.subtitle}>{subtitle}</Text>}
    </View>
  );
}

const s = StyleSheet.create({
  container: { alignItems: 'center', paddingVertical: 60 },
  iconWrap: { width: 88, height: 88, borderRadius: 28, backgroundColor: colors.primaryLight, justifyContent: 'center', alignItems: 'center', marginBottom: sp.xl, ...shadow.pink },
  icon: { fontSize: 38 },
  title: { fontSize: 18, fontWeight: '700', color: colors.text, marginBottom: sp.xs },
  subtitle: { fontSize: 14, color: colors.textMuted, textAlign: 'center', paddingHorizontal: 40, lineHeight: 20 },
});
