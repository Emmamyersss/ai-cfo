import { useEffect, useState } from 'react';
import { Slot, useRouter, useSegments } from 'expo-router';
import { Session } from '@supabase/supabase-js';
import { ActivityIndicator, View } from 'react-native';
import { supabase } from '../lib/supabase';

export default function RootLayout() {
  const [session, setSession] = useState<Session | null>(null);
  const [loaded, setLoaded] = useState(false);
  const router = useRouter();
  const segments = useSegments();
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => { setSession(data.session); setLoaded(true); });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, next) => setSession(next));
    return () => subscription.unsubscribe();
  }, []);
  useEffect(() => {
    if (!loaded) return;
    const isAuth = segments[0] === 'auth';
    if (!session && !isAuth) router.replace('/auth');
    else if (session && isAuth) router.replace('/');
  }, [loaded, session, segments, router]);
  if (!loaded) return <View style={{ flex: 1, justifyContent: 'center' }}><ActivityIndicator color="#183b66" /></View>;
  return <Slot />;
}
