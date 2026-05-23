import { GuestOrderModal } from '@/components/GuestOrderModal';
import { SeatGuestModal } from '@/components/SeatGuestModal';
import { TableCard } from '@/components/TableCard';
import { type Table } from '@/data/mockData';
import { getCaptain } from '@/lib/auth';
import { acknowledgeBill, acknowledgeWaiter, fetchTables, SessionExpiredError, type ApiTable } from '@/lib/captainApi';
import { orderStore } from '@/lib/orderStore';
import { playBillAlert, playWaiterAlert } from '@/lib/sound';
import { useTheme, type Colors } from '@/lib/theme';
import { useRouter } from 'expo-router';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

type Filter = 'all' | 'available' | 'occupied';

const FILTERS: { label: string; value: Filter }[] = [
  { label: 'All',       value: 'all' },
  { label: 'Available', value: 'available' },
  { label: 'Occupied',  value: 'occupied' },
];

function mapApiTable(api: ApiTable): Table {
  return {
    id:                api.id,
    number:            api.tableNumber,
    status:            api.status === 'OCCUPIED' ? 'occupied' : 'available',
    capacity:          api.capacity,
    active:            api.active,
    orderId:           api.activeSessionId ?? undefined,
    sessionId:         api.activeSessionId ?? undefined,
    pendingOrderCount: api.pendingOrderCount,
    billRequested:     api.billRequested,
    waiterCalled:      api.waiterCalled,
  };
}

export default function FloorScreen() {
  const router    = useRouter();
  const captain   = getCaptain();
  const firstName = captain?.name?.split(' ')[0] ?? 'Captain';
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const s = makeStyles(colors, insets.bottom + 80);

  const [filter, setFilter]         = useState<Filter>('all');
  const [tables, setTables]         = useState<Table[]>([]);
  const [loading, setLoading]       = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError]           = useState<string | null>(null);
  const [toast, setToast]           = useState<string | null>(null);

  // Guest session flow state
  const [seatGuestTable, setSeatGuestTable] = useState<Table | null>(null);
  const [guestOrderData, setGuestOrderData] = useState<{ sessionId: string; tableNumber: string } | null>(null);
  // tableId → { sessionId, tableNumber } for sessions created this session (cleared after order placed)
  const guestSessions = useRef<Map<string, { sessionId: string; tableNumber: string }>>(new Map());

  // Tracks last known bill/waiter state per table to detect false→true flips
  const prevAlertState = useRef<Map<string, { bill: boolean; waiter: boolean }>>(new Map());

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const load = useCallback(async (silent = false) => {
    const cap = getCaptain();
    if (!cap) return;
    if (!silent) setLoading(true);
    setError(null);
    try {
      const raw = await fetchTables(cap.restaurantId);
      const mapped = raw.map(mapApiTable);

      // Detect false → true flips and play alert sounds
      for (const t of mapped) {
        const prev = prevAlertState.current.get(t.id);
        if (prev) {
          if (!prev.bill && t.billRequested)   playBillAlert();
          if (!prev.waiter && t.waiterCalled)  playWaiterAlert();
        }
        prevAlertState.current.set(t.id, {
          bill:   t.billRequested  ?? false,
          waiter: t.waiterCalled ?? false,
        });
      }

      setTables(mapped);
    } catch (e: any) {
      if (e instanceof SessionExpiredError) { router.replace('/(tabs)/login'); return; }
      setError(e?.message ?? 'Failed to load tables');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    load();
    const poll = setInterval(() => load(true), 15_000);
    return () => clearInterval(poll);
  }, [load]);

  // Optimistic update when a new order/session is created locally
  useEffect(() => {
    return orderStore.subscribe(() => {
      const updated = orderStore.consumeUpdate();
      if (!updated) return;
      setTables(prev =>
        prev.map(t =>
          t.id === updated.tableId
            ? { ...t, status: 'occupied', orderId: updated.id, guestCount: updated.guestCount }
            : t
        )
      );
    });
  }, []);

  const handleAcknowledgeBill = async (tableId: string, sessionId: string) => {
    // Optimistic: clear badge immediately
    setTables(prev => prev.map(t => t.id === tableId ? { ...t, billRequested: false } : t));
    prevAlertState.current.set(tableId, {
      ...prevAlertState.current.get(tableId) ?? { bill: false, waiter: false },
      bill: false,
    });
    try {
      await acknowledgeBill(sessionId);
    } catch (e: any) {
      // Restore badge + show toast on failure
      setTables(prev => prev.map(t => t.id === tableId ? { ...t, billRequested: true } : t));
      prevAlertState.current.set(tableId, {
        ...prevAlertState.current.get(tableId) ?? { bill: false, waiter: false },
        bill: true,
      });
      showToast(e?.message ?? 'Failed to acknowledge bill');
    }
  };

  const handleAcknowledgeWaiter = async (tableId: string, sessionId: string) => {
    setTables(prev => prev.map(t => t.id === tableId ? { ...t, waiterCalled: false } : t));
    prevAlertState.current.set(tableId, {
      ...prevAlertState.current.get(tableId) ?? { bill: false, waiter: false },
      waiter: false,
    });
    try {
      await acknowledgeWaiter(sessionId);
    } catch (e: any) {
      setTables(prev => prev.map(t => t.id === tableId ? { ...t, waiterCalled: true } : t));
      prevAlertState.current.set(tableId, {
        ...prevAlertState.current.get(tableId) ?? { bill: false, waiter: false },
        waiter: true,
      });
      showToast(e?.message ?? 'Failed to acknowledge waiter');
    }
  };

  const filtered   = filter === 'all' ? tables : tables.filter(t => t.status === filter);
  const activeTbls = tables.filter(t => t.active !== false);
  const available  = activeTbls.filter(t => t.status === 'available').length;
  const occupied   = activeTbls.filter(t => t.status === 'occupied').length;

  const handleTablePress = (table: Table) => {
    if (table.status === 'available') {
      router.push(`/new-session?tableId=${table.id}`);
      return;
    }
    // Occupied table with a live session — open the live-menu order modal so
    // placeGuestOrder API is actually called on confirm.
    if (table.sessionId) {
      setGuestOrderData({ sessionId: table.sessionId, tableNumber: table.number });
      return;
    }
    orderStore.setInput({
      table: {
        id:         table.id,
        number:     table.number,
        guestCount: table.guestCount ?? 1,
      },
      order: null,
    });
    router.push('/menu');
  };

  const handleViewCustomer = (table: Table) => {
    router.push(`/customer-details?tableId=${table.id}&sessionId=${table.sessionId ?? ''}&tableNumber=${encodeURIComponent(table.number)}`);
  };

  if (loading) {
    return (
      <SafeAreaView style={s.safe}>
        <View style={s.center}>
          <ActivityIndicator size="large" color={colors.accent} />
          <Text style={s.loadingTxt}>Loading floor…</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (error) {
    return (
      <SafeAreaView style={s.safe}>
        <View style={s.center}>
          <Text style={s.errorEmoji}>⚠️</Text>
          <Text style={s.errorTxt}>{error}</Text>
          <TouchableOpacity style={s.retryBtn} onPress={() => load()} activeOpacity={0.8}>
            <Text style={s.retryTxt}>Try Again</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={s.safe}>
      {toast && (
        <View style={s.toast}>
          <Text style={s.toastText}>{toast}</Text>
        </View>
      )}

      {seatGuestTable && (
        <SeatGuestModal
          visible={!!seatGuestTable}
          table={seatGuestTable}
          onDismiss={() => setSeatGuestTable(null)}
          onSessionCreated={() => {
            load(true);
            showToast(`Session created for Table ${seatGuestTable.number}`);
          }}
          onPlaceOrder={(sessionId, tableNumber) => {
            guestSessions.current.set(seatGuestTable.id, { sessionId, tableNumber });
            setSeatGuestTable(null);
            setGuestOrderData({ sessionId, tableNumber });
          }}
        />
      )}

      {guestOrderData && (
        <GuestOrderModal
          visible={!!guestOrderData}
          sessionId={guestOrderData.sessionId}
          restaurantId={captain?.restaurantId ?? ''}
          tableNumber={guestOrderData.tableNumber}
          onDismiss={() => setGuestOrderData(null)}
          onOrderPlaced={() => {
            // Clear this session from the pending map
            for (const [tid, gs] of guestSessions.current.entries()) {
              if (gs.sessionId === guestOrderData.sessionId) {
                guestSessions.current.delete(tid);
                break;
              }
            }
            setGuestOrderData(null);
            load(true);
            showToast('Guest order placed!');
          }}
        />
      )}
      <View style={s.container}>
        {/* Header */}
        <View style={s.header}>
          <View>
            <Text style={s.greeting}>Welcome, {firstName}</Text>
            <Text style={s.title}>Floor Overview</Text>
            <Text style={s.subtitle}>{tables.length} tables · auto-updates every 5s</Text>
          </View>
          <View style={s.liveChip}>
            <View style={s.liveDot} />
            <Text style={s.liveText}>LIVE</Text>
          </View>
        </View>

        {/* Stats */}
        <View style={s.statsRow}>
          <View style={[s.statCard, s.statAvailable]}>
            <Text style={s.statCount}>{available}</Text>
            <Text style={s.statLabel}>Available</Text>
          </View>
          <View style={[s.statCard, s.statOccupied]}>
            <Text style={s.statCount}>{occupied}</Text>
            <Text style={s.statLabel}>Occupied</Text>
          </View>
          <View style={[s.statCard, s.statTotal]}>
            <Text style={s.statCount}>{tables.length}</Text>
            <Text style={s.statLabel}>Total</Text>
          </View>
        </View>

        {/* Filters */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={s.filterScroll}
          contentContainerStyle={s.filterContent}
        >
          {FILTERS.map(f => (
            <TouchableOpacity
              key={f.value}
              style={[s.chip, filter === f.value && s.chipActive]}
              onPress={() => setFilter(f.value)}
              activeOpacity={0.72}
            >
              <Text style={[s.chipLabel, filter === f.value && s.chipLabelActive]}>
                {f.label}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Table grid */}
        <FlatList<Table>
          data={filtered}
          keyExtractor={item => item.id}
          numColumns={2}
          style={s.list}
          columnWrapperStyle={s.row}
          contentContainerStyle={s.grid}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => { setRefreshing(true); load(true); }}
              tintColor={colors.accent}
              colors={[colors.accent]}
            />
          }
          renderItem={({ item }) => (
            <View style={s.cell}>
              <TableCard
                table={item}
                onPress={handleTablePress}
                onViewCustomer={handleViewCustomer}
                onAcknowledgeBill={
                  item.billRequested && item.sessionId
                    ? () => handleAcknowledgeBill(item.id, item.sessionId!)
                    : undefined
                }
                onAcknowledgeWaiter={
                  item.waiterCalled && item.sessionId
                    ? () => handleAcknowledgeWaiter(item.id, item.sessionId!)
                    : undefined
                }
                onSeatGuest={
                  item.active !== false && item.status === 'available'
                    ? () => setSeatGuestTable(item)
                    : undefined
                }
                onPlaceGuestOrder={
                  guestSessions.current.has(item.id)
                    ? () => {
                        const gs = guestSessions.current.get(item.id)!;
                        setGuestOrderData(gs);
                      }
                    : undefined
                }
              />
            </View>
          )}
        />
      </View>
    </SafeAreaView>
  );
}

const makeStyles = (c: Colors, bottomPad = 96) => StyleSheet.create({
  safe:      { flex: 1, backgroundColor: c.bg },
  container: { flex: 1, paddingHorizontal: 14 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingTop: 16,
    paddingBottom: 12,
  },
  greeting: { fontSize: 11, color: c.accent, fontWeight: '700', letterSpacing: 0.2, marginBottom: 1 },
  title:    { fontSize: 22, fontWeight: '700', color: c.text, letterSpacing: 0.1 },
  subtitle: { fontSize: 12, color: c.textSub, fontWeight: '500', marginTop: 1 },
  liveChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: c.successBg,
    borderRadius: 16,
    paddingHorizontal: 8,
    paddingVertical: 4,
    gap: 4,
    borderWidth: 1,
    borderColor: c.successBorder,
  },
  liveDot:  { width: 5, height: 5, borderRadius: 2.5, backgroundColor: c.success },
  liveText: { fontSize: 10, fontWeight: '800', color: c.success, letterSpacing: 0.8 },
  statsRow: { flexDirection: 'row', gap: 8, marginBottom: 12 },
  statCard: {
    flex: 1, borderRadius: 14, padding: 11,
    alignItems: 'center', gap: 3, borderWidth: 1,
  },
  statAvailable: { backgroundColor: c.successBg,              borderColor: c.successBorder },
  statOccupied:  { backgroundColor: c.dangerBg,               borderColor: 'rgba(239,68,68,0.35)' },
  statTotal:     { backgroundColor: c.card,                   borderColor: c.cardBorder },
  center:        { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 14 },
  loadingTxt:    { fontSize: 13, color: c.textSub, fontWeight: '500' },
  errorEmoji:    { fontSize: 36 },
  errorTxt:      { fontSize: 13, color: c.textSub, textAlign: 'center', paddingHorizontal: 32 },
  retryBtn:      { backgroundColor: c.accent, borderRadius: 10, paddingHorizontal: 24, paddingVertical: 10 },
  retryTxt:      { color: '#fff', fontSize: 13, fontWeight: '700' },
  toast: {
    position: 'absolute', top: 12, alignSelf: 'center', zIndex: 99,
    backgroundColor: 'rgba(239,68,68,0.92)', borderRadius: 10,
    paddingHorizontal: 16, paddingVertical: 8,
  },
  toastText: { color: '#fff', fontSize: 13, fontWeight: '600' },
  statCount: { fontSize: 22, fontWeight: '800', color: c.text },
  statLabel: {
    fontSize: 9, color: c.textSub, fontWeight: '700',
    textTransform: 'uppercase', letterSpacing: 0.8,
  },
  filterScroll:  { flexGrow: 0, height: 38, marginBottom: 12 },
  filterContent: { gap: 6, paddingRight: 4, alignItems: 'center' },
  chip: {
    height: 30,
    paddingHorizontal: 13,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: c.card,
    borderWidth: 1,
    borderColor: c.cardBorder,
  },
  chipActive:      { backgroundColor: c.accent, borderColor: c.accent },
  chipLabel:       { fontSize: 12, fontWeight: '600', color: c.textSub },
  chipLabelActive: { color: '#ffffff' },
  list: { flex: 1 },
  grid: { paddingBottom: bottomPad },
  row:  { gap: 10, marginBottom: 10 },
  cell: { flex: 1 },
});
