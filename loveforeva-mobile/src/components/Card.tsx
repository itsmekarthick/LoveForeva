import React from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { ReactNode } from 'react';

interface CardProps { children: ReactNode; style?: ViewStyle; }

export default function Card({ children, style }: CardProps) {
  return <View style={[s.card, style]}>{children}</View>;
}

const s = StyleSheet.create({
  card: { backgroundColor: '#FFF', borderRadius: 16, borderWidth: 1, borderColor: '#F3F4F6', padding: 16, marginBottom: 12 },
});
