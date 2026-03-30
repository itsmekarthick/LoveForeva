import React from 'react';
import { View, Text, Image, StyleSheet } from 'react-native';

interface AvatarProps { name: string; url?: string | null; size?: number; }

export default function Avatar({ name, url, size = 40 }: AvatarProps) {
  return (
    <View style={[s.container, { width: size, height: size, borderRadius: size / 2 }]}>
      {url ? (
        <Image source={{ uri: url }} style={{ width: size, height: size, borderRadius: size / 2 }} />
      ) : (
        <Text style={[s.letter, { fontSize: size * 0.4 }]}>{(name || '?').charAt(0).toUpperCase()}</Text>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  container: { backgroundColor: '#D946EF', justifyContent: 'center', alignItems: 'center', overflow: 'hidden' },
  letter: { color: '#FFF', fontWeight: '700' },
});
