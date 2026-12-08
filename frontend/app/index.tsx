import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, RefreshControl, ScrollView, Text, View } from 'react-native';
import { api } from '../lib/api';
import { supabase } from '../lib/supabase';

type Membership = { business_id: string; role: string; businesses: { id: string; name: string; currency: string } };
type Dashboard = { revenue: string; expenses: string; net_profit: string; outstanding_revenue: string; transaction_count: number; recent_transactions: Array<{ id: string; kind: string; amount: string; category: string; transaction_date: string }> };
const navy = '#142d4e';
const money = (value: string | number, currency = 'INR') => new Intl.NumberFormat('en-IN', { style: 'currency', currency, maximumFractionDigits: 2 }).format(Number(value));

export default function DashboardScreen() {
  const [business, setBusiness] = useState<Membership | null>(null);
  const [data, setData] = useState<Dashboard | null>(null);
  const [busy, setBusy] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const load = useCallback(async () => {
    try {
      const memberships = await api<Membership[]>('/api/v1/businesses');
      if (!memberships.length) { setBusiness(null); setData(null); return; }
      setBusiness(memberships[0]);
      setData(await api<Dashboard>(`/api/v1/dashboard?business_id=${memberships[0].business_id}`));
    } catch (e) { Alert.alert('Unable to load dashboard', e instanceof Error ? e.message : 'Try again.'); }
    finally { setBusy(false); setRefreshing(false); }
  }, []);
  useEffect(() => { void load(); }, [load]);
  async function createBusiness() {
    try {
      const result = await api('/api/v1/businesses', { method: 'POST', body: JSON.stringify({ name: 'My Business', currency: 'INR' }) });
      await load();
    } catch (e) { Alert.alert('Could not create business', e instanceof Error ? e.message : 'Try again.'); }
  }
  if (busy) return <View style={{ flex: 1, justifyContent: 'center' }}><ActivityIndicator color={navy} /></View>;
  return <ScrollView style={{ flex: 1, backgroundColor: '#f4f7fb' }} contentContainerStyle={{ padding: 20, maxWidth: 850, width: '100%', alignSelf: 'center' }} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); void load(); }} />}>
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}><View><Text style={{ color: '#718096' }}>AI CFO / Overview</Text><Text style={{ fontSize: 26, fontWeight: '800', color: navy }}>{business?.businesses.name ?? 'Welcome'}</Text></View><Pressable onPress={() => supabase.auth.signOut()}><Text style={{ color: navy, fontWeight: '600' }}>Sign out</Text></Pressable></View>
    {!business ? <View style={card}><Text style={{ fontSize: 18, fontWeight: '700', color: navy }}>Set up your business</Text><Text style={{ color: '#65758b', marginVertical: 10 }}>Create a business workspace to start tracking finances.</Text><Pressable onPress={createBusiness} style={button}><Text style={{ color: 'white', fontWeight: '700' }}>Create my business</Text></Pressable></View> : <>
      <Text style={{ color: '#718096', marginBottom: 12 }}>Last 30 days · figures from recorded transactions</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>{[['Revenue', data?.revenue], ['Expenses', data?.expenses], ['Net profit', data?.net_profit], ['Outstanding', data?.outstanding_revenue]].map(([label, amount]) => <View key={String(label)} style={[card, { flexGrow: 1, flexBasis: 155 }]}><Text style={{ color: '#718096' }}>{label}</Text><Text style={{ color: navy, fontSize: 21, fontWeight: '800', marginTop: 9 }}>{money(amount ?? 0, business.businesses.currency)}</Text></View>)}</View>
      <View style={[card, { marginTop: 14 }]}><Text style={{ color: navy, fontSize: 18, fontWeight: '700', marginBottom: 14 }}>Recent transactions</Text>{data?.recent_transactions.length ? data.recent_transactions.map((row) => <View key={row.id} style={{ paddingVertical: 12, borderTopWidth: 1, borderColor: '#edf1f5', flexDirection: 'row', justifyContent: 'space-between' }}><View><Text style={{ color: navy, fontWeight: '600' }}>{row.category}</Text><Text style={{ color: '#718096', fontSize: 12 }}>{row.transaction_date}</Text></View><Text style={{ color: row.kind === 'revenue' ? '#13805c' : '#aa4350', fontWeight: '700' }}>{row.kind === 'revenue' ? '+' : '−'}{money(row.amount, business.businesses.currency)}</Text></View>) : <Text style={{ color: '#718096' }}>No transactions in this period yet.</Text>}</View>
    </>}
  </ScrollView>;
}
const card = { backgroundColor: 'white', borderRadius: 16, padding: 18 } as const;
const button = { backgroundColor: navy, alignSelf: 'flex-start', borderRadius: 9, paddingVertical: 12, paddingHorizontal: 16 } as const;
