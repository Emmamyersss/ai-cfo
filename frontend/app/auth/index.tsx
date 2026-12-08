import { useState } from 'react';
import { Alert, Pressable, Text, TextInput, View } from 'react-native';
import { Link } from 'expo-router';
import { supabase, isSupabaseConfigured } from '../../lib/supabase';

const navy = '#142d4e';
export default function AuthScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [signup, setSignup] = useState(false);
  const [busy, setBusy] = useState(false);
  async function submit() {
    if (!isSupabaseConfigured) return Alert.alert('Setup needed', 'Configure Supabase URL and anon key in frontend/.env.');
    setBusy(true);
    const result = signup
      ? await supabase.auth.signUp({ email: email.trim(), password })
      : await supabase.auth.signInWithPassword({ email: email.trim(), password });
    setBusy(false);
    if (result.error) Alert.alert('Could not sign in', result.error.message);
    else if (signup && !result.data.session) Alert.alert('Check your email', 'Confirm your email, then sign in.');
  }
  return <View style={{ flex: 1, backgroundColor: '#f4f7fb', justifyContent: 'center', padding: 24 }}>
    <View style={{ maxWidth: 430, width: '100%', alignSelf: 'center', backgroundColor: 'white', padding: 28, borderRadius: 20 }}>
      <Text style={{ color: navy, fontSize: 30, fontWeight: '800' }}>AI CFO</Text>
      <Text style={{ color: '#607086', marginTop: 8, marginBottom: 24 }}>A clearer picture of your business finances.</Text>
      <TextInput autoCapitalize="none" keyboardType="email-address" placeholder="Email address" value={email} onChangeText={setEmail} style={field} />
      <TextInput secureTextEntry placeholder="Password" value={password} onChangeText={setPassword} style={field} />
      <Pressable onPress={submit} disabled={busy} style={button}><Text style={{ color: 'white', fontWeight: '700', textAlign: 'center' }}>{busy ? 'Please wait…' : signup ? 'Create account' : 'Sign in'}</Text></Pressable>
      <Pressable onPress={() => setSignup(!signup)} style={{ padding: 14 }}><Text style={{ textAlign: 'center', color: navy }}>{signup ? 'Already have an account? Sign in' : 'New here? Create an account'}</Text></Pressable>
      {!signup && <Link href="/auth/forgot" style={{ textAlign: 'center', color: '#607086' }}>Forgot password?</Link>}
    </View>
  </View>;
}
const field = { borderWidth: 1, borderColor: '#dce4ee', borderRadius: 10, padding: 13, marginBottom: 12, fontSize: 16 } as const;
const button = { backgroundColor: navy, borderRadius: 10, padding: 15, marginTop: 6 } as const;
