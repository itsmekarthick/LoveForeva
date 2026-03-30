import React from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { ReactNode } from 'react';
import { colors, shadow, radius, sp } from '../theme';

interface CardProps { children: ReactNode; style?: ViewStyle; elevated?: boolean; }

export default function Card({ children, style, elevated }: CardProps) {
  return <View style={[elevated ? s.elevated : s.card, style]}>{children}</View>;
}

const s = StyleSheet.create({
  card: { backgroundColor: colors.surface, borderRadius: radius.lg, padding: sp.lg, ...shadow.sm },
  elevated: { backgroundColor: colors.surface, borderRadius: radius.xl, padding: sp.xl, ...shadow.md },
});
