import React from 'react';
import { useEffect, useState } from 'react';
import { Slot, useRouter, useSegments, useNavigationContainerRef } from 'expo-router';
import { Provider, useSelector, useDispatch } from 'react-redux';
import { store } from '../src/redux/store';
import type { RootState, AppDispatch } from '../src/redux/store';
import { restoreAuth } from '../src/redux/slices/authSlice';
import { StatusBar } from 'expo-status-bar';

function AuthGate() {
  const router = useRouter();
  const segments = useSegments();
  const dispatch = useDispatch<AppDispatch>();
  const { isAuthenticated, isLoading } = useSelector((s: RootState) => s.auth);
  const [isMounted, setIsMounted] = useState(false);
  const navRef = useNavigationContainerRef();

  useEffect(() => {
    dispatch(restoreAuth());
  }, [dispatch]);

  // Wait for navigation to be ready
  useEffect(() => {
    if (navRef?.isReady()) {
      setIsMounted(true);
    }
    const unsubscribe = navRef?.addListener?.('state', () => {
      if (navRef.isReady()) setIsMounted(true);
    });
    return () => { if (unsubscribe) unsubscribe(); };
  }, [navRef]);

  useEffect(() => {
    if (!isMounted || isLoading) return;
    const inAuth = segments[0] === '(auth)';
    if (!isAuthenticated && !inAuth) {
      router.replace('/(auth)/welcome');
    } else if (isAuthenticated && inAuth) {
      router.replace('/(tabs)');
    }
  }, [isAuthenticated, isLoading, isMounted, segments]);

  return (
    <>
      <StatusBar style="dark" />
      <Slot />
    </>
  );
}

export default function RootLayout() {
  return (
    <Provider store={store}>
      <AuthGate />
    </Provider>
  );
}
