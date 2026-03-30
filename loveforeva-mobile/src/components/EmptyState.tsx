import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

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
  iconWrap: { width: 80, height: 80, borderRadius: 40, backgroundColor: '#FCE7F3', justifyContent: 'center', alignItems: 'center', marginBottom: 16 },
  icon: { fontSize: 36 },
  title: { fontSize: 18, fontWeight: '700', color: '#1F2937', marginBottom: 4 },
  subtitle: { fontSize: 14, color: '#6B7280', textAlign: 'center', paddingHorizontal: 40 },
});
