import React from 'react';
import { Stack } from 'expo-router';

export default function GroupDetailLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="expenses" />
      <Stack.Screen name="gallery" />
      <Stack.Screen name="timeline" />
      <Stack.Screen name="itinerary" />
      <Stack.Screen name="gifts" />
      <Stack.Screen name="settings" />
    </Stack>
  );
}
