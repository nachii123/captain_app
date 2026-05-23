import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Alert,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useFocusEffect } from '@react-navigation/native';
import { OrderCard } from '@/components/OrderCard';
import { EmptyState, ErrorScreen, LoadingScreen } from '@/components/ScreenFeedback';
import { orderStore } from '@/lib/orderStore';
import { useTheme, type Colors } from '@/lib/theme';
import { getCaptain } from '@/lib/auth';
import { acceptOrder, rejectOrder, fetchPendingOrders, fetchTables, markOrderPreparing, markOrderReady, markOrderItemServed, SessionExpiredError, type ApiPendingOrder } from '@/lib/captainApi';
import { notifyNewOrder } from '@/lib/notifications';
import { pendingCountStore } from '@/lib/pendingCountStore';
import { toTimeAgo } from '@/lib/timeUtils';
import type { Order } from '@/data/mockData';

// ─── Helpers ───────────────────────────────────────────────────────────────

const STATUS_MAP: Record<string, Order['status']> = {
  PENDING:   'incoming',
  PREPARING: 'preparing',
  READY:     'ready',
  SERVED:    'served',
};

function mapApiOrder(api: ApiPendingOrder, tableMap: Map<string, string>): Order {
  return {
    id:          api.id,
    tableId:     api.tableId,
    tableNumber: tableMap.get(api.tableId) ?? api.tableId,
    status:      STATUS_MAP[api.status.toUpperCase()] ?? 'incoming',
    items:       api.items.map(i => ({
      id:       i.id,
      name:     i.menuItemName,
      price:    i.unitPrice,
      quantity: i.quantity,
      status:   'pending' as const,
      image:    i.imageUrl,
    })),
    total:      api.totalAmount,
    guestCount: 1,
    timeAgo:    toTimeAgo(api.createdAt),
  };
}

// ─── Screen ────────────────────────────────────────────────────────────────

export default function IncomingOrdersScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const s = makeStyles(colors, insets.bottom + 80);

  const [orders, setOrders]         = useState<Order[]>([]);
  const [loading, setLoading]       = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError]           = useState<string | null>(null);
  const [accepting, setAccepting]   = useState<Set<string>>(new Set());
  const tableMap = useRef<Map<string, string>>(new Map());
  // One active timer per orderId (preparing or ready — whichever is next).
  // Keyed by orderId so we can cancel if the screen unmounts mid-chain.
  const pendingTimers = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());
  // IDs we've already seen — used to detect genuinely new orders for notifications.
  const knownOrderIds = useRef<Set<string>>(new Set());
  const isFirstLoad   = useRef(true);

  // Fetch tables once to build tableId → tableNumber lookup
  useEffect(() => {
    const captain = getCaptain();
    if (!captain) return;
    fetchTables(captain.restaurantId)
      .then(tables => {
        tables.forEach(t => tableMap.current.set(t.id, t.tableNumber));
      })
      .catch(() => {});
  }, []);

  const load = useCallback(async (silent = false) => {
    const captain = getCaptain();
    if (!captain) return;
    if (!silent) setLoading(true);
    setError(null);
    try {
      const raw = await fetchPendingOrders(captain.restaurantId);
      pendingCountStore.set(raw.length);
      setOrders(raw.map(o => mapApiOrder(o, tableMap.current)));

      if (isFirstLoad.current) {
        // Seed known IDs silently — don't notify for orders that already existed
        raw.forEach(o => knownOrderIds.current.add(o.id));
        isFirstLoad.current = false;
      } else {
        // On every subsequent poll, notify for any ID we haven't seen before
        for (const o of raw) {
          if (!knownOrderIds.current.has(o.id)) {
            knownOrderIds.current.add(o.id);
            notifyNewOrder(
              tableMap.current.get(o.tableId) ?? o.tableId,
              o.items.length,
              o.totalAmount,
            );
          }
        }
      }
    } catch (e: any) {
      if (e instanceof SessionExpiredError) { router.replace('/(tabs)/login'); return; }
      setError(e?.message ?? 'Failed to load orders');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    load();
    const pollTimer = setInterval(() => load(true), 30_000);
    const timers = pendingTimers.current;
    return () => {
      clearInterval(pollTimer);
      timers.forEach(t => clearTimeout(t)); // cancel any mid-chain timers on unmount
    };
  }, [load]);

  useFocusEffect(
    useCallback(() => {
      load(true);
    }, [load])
  );

  // ── Timer chain helpers ────────────────────────────────────────────────────
  const STEP_DELAY = 2 * 60 * 1000;

  // accept → (+2min) → preparing → (+2min) → ready → (+2min) → serve each item
  // itemIds are captured at accept time and carried through the chain closure.
  // Each step only fires if the previous API call succeeded.

  const scheduleServed = (orderId: string, itemIds: string[]) => {
    const t = setTimeout(async () => {
      pendingTimers.current.delete(orderId);
      try {
        await Promise.all(itemIds.map(iid => markOrderItemServed(orderId, iid)));
      } catch { /* silent */ }
    }, STEP_DELAY);
    pendingTimers.current.set(orderId, t);
  };

  const scheduleReady = (orderId: string, itemIds: string[]) => {
    const t = setTimeout(async () => {
      pendingTimers.current.delete(orderId);
      try {
        await markOrderReady(orderId);
        scheduleServed(orderId, itemIds);
      } catch { /* silent — don't chain to served if ready failed */ }
    }, STEP_DELAY);
    pendingTimers.current.set(orderId, t);
  };

  const schedulePrep = (orderId: string, itemIds: string[]) => {
    const t = setTimeout(async () => {
      pendingTimers.current.delete(orderId);
      try {
        await markOrderPreparing(orderId);
        scheduleReady(orderId, itemIds);
      } catch { /* silent — don't chain to ready if preparing failed */ }
    }, STEP_DELAY);
    pendingTimers.current.set(orderId, t);
  };

  const handleRefresh = () => {
    setRefreshing(true);
    load(true);
  };

  const handleAccept = async (id: string) => {
    setAccepting(prev => new Set(prev).add(id));
    try {
      const order = orders.find(o => o.id === id);
      const itemIds = order?.items.map(i => i.id) ?? [];
      await acceptOrder(id);                        // 1. PUT /accept
      setOrders(prev => prev.filter(o => o.id !== id));
      schedulePrep(id, itemIds);                    // 2. +2min → preparing → +2min → ready → +2min → serve all items
    } catch (e: any) {
      Alert.alert('Failed to accept', e?.message ?? 'Something went wrong. Please try again.');
    } finally {
      setAccepting(prev => { const s = new Set(prev); s.delete(id); return s; });
    }
  };

  const handleReject = (id: string) => {
    Alert.alert(
      'Reject Order',
      'This will remove the order from your list. Are you sure?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reject',
          style: 'destructive',
          onPress: async () => {
            try {
              await rejectOrder(id, 'Out of stock');
            } catch { /* silent — order already removed from UI */ }
            setOrders(prev => prev.filter(o => o.id !== id));
          },
        },
      ]
    );
  };

  const handleModify = (order: Order) => {
    orderStore.setInput({
      table: {
        id:         order.tableId,
        number:     order.tableNumber,
        guestCount: order.guestCount,
        guestName:  order.guestName,
      },
      order,
    });
    router.push('/menu');
  };

  if (loading) return <LoadingScreen message="Loading orders…" />;
  if (error)   return <ErrorScreen error={error} onRetry={() => load()} />;

  // ─── Content ─────────────────────────────────────────────────────────────
  return (
    <SafeAreaView style={s.safe}>
      <ScrollView
        style={s.scroll}
        contentContainerStyle={s.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={colors.accent}
            colors={[colors.accent]}
          />
        }
      >
        <View style={s.header}>
          <Text style={s.title}>Pending Orders</Text>
          {orders.length > 0 && (
            <View style={s.countBadge}>
              <Text style={s.countText}>{orders.length}</Text>
            </View>
          )}
        </View>
        <Text style={s.subtitle}>Pull to refresh · auto-updates every 30s</Text>

        {orders.length === 0 ? (
          <EmptyState emoji="🍽️" title="All clear!" subtitle="No pending orders right now" />
        ) : (
          <View style={s.list}>
            {orders.map(order => (
              <OrderCard
                key={order.id}
                order={order}
                acceptLoading={accepting.has(order.id)}
                onAccept={() => handleAccept(order.id)}
                onReject={() => handleReject(order.id)}
                onModify={() => handleModify(order)}
              />
            ))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const makeStyles = (c: Colors, bottomPad = 96) => StyleSheet.create({
  safe:    { flex: 1, backgroundColor: c.bg },
  scroll:  { flex: 1 },
  content: { padding: 14, paddingBottom: bottomPad },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 3,
    marginTop: 6,
  },
  title: { fontSize: 22, fontWeight: '700', color: c.text, letterSpacing: 0.1 },
  countBadge: {
    backgroundColor: c.accent,
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 5,
  },
  countText:     { color: '#ffffff', fontSize: 11, fontWeight: '800' },
  subtitle:      { fontSize: 12, color: c.textSub, fontWeight: '500', marginBottom: 16 },
  list:          { gap: 12 },
});
