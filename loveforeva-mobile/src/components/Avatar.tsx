import React from 'react';
import { View, Text, Image, StyleSheet } from 'react-native';
import { shadow } from '../theme';

interface AvatarProps { name: string; url?: string | null; size?: number; }

export default function Avatar({ name, url, size = 40 }: AvatarProps) {
  const r = size / 2;
  return (
    <View style={[s.container, { width: size, height: size, borderRadius: r }, shadow.sm]}>
      {url ? (
        <Image source={{ uri: url }} style={{ width: size, height: size, borderRadius: r }} />
      ) : (
        <Text style={[s.letter, { fontSize: size * 0.38 }]}>{(name || '?').charAt(0).toUpperCase()}</Text>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  container: { backgroundColor: '#C084FC', justifyContent: 'center', alignItems: 'center', overflow: 'hidden' },
  letter: { color: '#FFF', fontWeight: '700' },
});
