import { useEffect, useState } from 'react';
import { Redirect, useRouter } from 'expo-router';
import type { Session } from '@supabase/supabase-js';
import { Loader } from '../core/ui';
import { supabase } from '../core/supabase';
import { HomeScreen } from '../modules/home';
import { clearCachedContactQr } from '../core/utils/qrCache';

export default function HomePage() {
  const router = useRouter();
  const [session, setSession] = useState<'checking' | 'in' | 'out'>('checking');
  const [userName, setUserName] = useState<string | null>(null);
  const [userEmail, setUserEmail] = useState<string | null>(null);

  const [userId, setUserId] = useState<string | null>(null);

  useEffect(() => {
    const apply = (authSession: Session | null) => {
      setSession(authSession ? 'in' : 'out');
      setUserId(authSession?.user.id ?? null);
      setUserName(authSession?.user.user_metadata?.full_name ?? null);
      setUserEmail(authSession?.user.email ?? null);
    };
    supabase.auth.getSession().then(({ data }) => apply(data.session));
    const { data: sub } = supabase.auth.onAuthStateChange((_event, authSession) => apply(authSession));
    return () => sub.subscription.unsubscribe();
  }, []);

  if (session === 'checking') return <Loader />;
  if (session === 'out') return <Redirect href="/sign-in" />;

  return (
    <HomeScreen
      userId={userId}
      userEmail={userEmail}
      onSavedScans={() => router.push('/saved-scans')}
      userName={userName}
      onScanQr={() => router.push('/scan-qr')}
      onShowQr={() => router.push('/show-qr')}
      onEditProfile={() => router.push('/edit-profile')}
      onTemplates={() => router.push('/templates')}
      onSignOut={async () => {
        await supabase.auth.signOut();
        await clearCachedContactQr();
        router.replace('/sign-in');
      }}
    />
  );
}
