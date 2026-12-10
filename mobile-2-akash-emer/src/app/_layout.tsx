import { useEffect, useState } from 'react';
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { supabase } from '../core/supabase';
import { useSupabaseSessionLifecycle } from '../core/hooks/useSupabaseSessionLifecycle';
import { Loader } from '../core/ui';

export default function RootLayout() {
  const [session, setSession] = useState<'checking' | 'in' | 'out'>('checking');
  const router = useRouter();
  const segments = useSegments() as string[];

  useSupabaseSessionLifecycle();

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session ? 'in' : 'out');
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_event, authSession) => {
      setSession(authSession ? 'in' : 'out');
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (session === 'checking') return;
    const onSignIn = segments[0] === 'sign-in';
    const onStart = segments.length === 0 || segments[0] === 'index';

    if (session === 'out' && !onSignIn) {
      router.replace('/sign-in');
    } else if (session === 'in' && (onSignIn || onStart)) {
      router.replace('/home');
    }
  }, [session, segments]);

  if (session === 'checking') return <Loader />;

  return (
    <>
      <StatusBar style="auto" />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="sign-in" />
        <Stack.Screen name="home" />
        <Stack.Screen name="show-qr" />
        <Stack.Screen name="scan-qr" />
        <Stack.Screen name="viewer" />
        <Stack.Screen name="edit-profile" />
        <Stack.Screen name="saved-scans" />
        <Stack.Screen name="templates" />
      </Stack>
    </>
  );
}