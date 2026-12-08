import { useState } from 'react';
import { Alert, Pressable, Text, TextInput, View } from 'react-native';
import { supabase } from '../../lib/supabase';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  async function send() {
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim());
    Alert.alert(error ? 'Unable to send reset email' : 'Check your email', error?.message ?? 'If an account exists for this address, a reset link is on its way.');
  }
  return <View style={{ flex: 1, justifyContent: 'center', padding: 24, backgroundColor: '#f4f7fb' }}>
    <Text style={{ fontSize: 25, fontWeight: '700', color: '#142d4e', marginBottom: 10 }}>Reset password</Text>
    <TextInput autoCapitalize="none" keyboardType="email-address" placeholder="Email address" value={email} onChangeText={setEmail} style={{ backgroundColor: 'white', borderWidth: 1, borderColor: '#dce4ee', borderRadius: 10, padding: 14 }} />
    <Pressable onPress={send} style={{ backgroundColor: '#142d4e', borderRadius: 10, padding: 15, marginTop: 14 }}><Text style={{ color: 'white', textAlign: 'center', fontWeight: '700' }}>Send reset link</Text></Pressable>
  </View>;
}
