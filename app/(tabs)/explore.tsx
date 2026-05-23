import { EmptyState, ErrorScreen, LoadingScreen } from '@/components/ScreenFeedback';
import { getCaptain } from '@/lib/auth';
import {
  fetchActiveOrders,
  markOrderItemServed,
  markOrderPreparing,
  markOrderReady,
  type ApiPendingOrder,
} from '@/lib/captainApi';
import { toTimeAgo } from '@/lib/timeUtils';
import { useTheme, type Colors } from '@/lib/theme';
import { useFocusEffect } from '@react-navigation/native';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

// ─── Config ────────────────────────────────────────────────────────────────

type OrderStatus = 'ACCEPTED' | 'PREPARING' | 'READY' | 'SERVED' | string;

const TIMELINE_STEPS = [
  { key: 'ACCEPTED',  label: 'Accepted'   },
  { key: 'PREPARING', label: 'Preparing'  },
  { key: 'READY',     label: 'Ready'      },
  { key: 'SERVED',    label: 'Served'     },
];
const STEP_INDEX: Record<string, number> = {
  ACCEPTED: 0, PREPARING: 1, READY: 2, SERVED: 3,
};

const ITEM_STATUS_COLOR: Record<string, { color: string; bg: string }> = {
  PENDING:   { color: '#3B82F6', bg: 'rgba(59,130,246,0.12)'  },
  ACCEPTED:  { color: '#8B5CF6', bg: 'rgba(139,92,246,0.12)'  },
  PREPARING: { color: '#F59E0B', bg: 'rgba(245,158,11,0.12)'  },
  READY:     { color: '#22C55E', bg: 'rgba(34,197,94,0.12)'   },
  SERVED:    { color: '#6B7280', bg: 'rgba(107,114,128,0.12)' },
};

// ─── Screen ────────────────────────────────────────────────────────────────

export default function ActiveOrdersScreen() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const s = makeStyles(colors, insets.bottom + 80);

  const [orders, setOrders]         = useState<ApiPendingOrder[]>([]);
  const [loading, setLoading]       = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError]           = useState<string | null>(null);
  const [advancing, setAdvancing]   = useState<Set<string>>(new Set());
  // tableId → tableNumber lookup built from order data
  const tableMap = useRef<Map<string, string>>(new Map());

  const load = useCallback(async (silent = false) => {
    const captain = getCaptain();
    if (!captain) return;
    if (!silent) setLoading(true);
    setError(null);
    try {
      const raw = await fetchActiveOrders(captain.restaurantId);
      raw.forEach(o => {
        if (o.tableNumber) tableMap.current.set(o.tableId, o.tableNumber);
      });
      setOrders(raw);
    } catch (e: any) {
      setError(e?.message ?? 'Failed to load active orders');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    load();
    const poll = setInterval(() => load(true), 30_000);
    return () => clearInterval(poll);
  }, [load]);

  useFocusEffect(
    useCallback(() => {
      load(true);
    }, [load])
  );

  const handleAdvance = async (order: ApiPendingOrder) => {
    setAdvancing(prev => new Set(prev).add(order.id));
    try {
      const s = order.status.toUpperCase();
      if (s === 'ACCEPTED') {
        await markOrderPreparing(order.id);
        setOrders(prev => prev.map(o =>
          o.id === order.id ? { ...o, status: 'PREPARING' } : o
        ));
      } else if (s === 'PREPARING') {
        await markOrderReady(order.id);
        setOrders(prev => prev.map(o =>
          o.id === order.id ? { ...o, status: 'READY' } : o
        ));
      } else if (s === 'READY') {
        const itemIds = order.items.map(i => i.id);
        await Promise.all(itemIds.map(iid => markOrderItemServed(order.id, iid)));
        setOrders(prev => prev.map(o =>
          o.id === order.id ? { ...o, status: 'SERVED' } : o
        ));
      }
    } catch { /* silent — poll will correct status */ }
    finally {
      setAdvancing(prev => { const s = new Set(prev); s.delete(order.id); return s; });
    }
  };

  const tableLabel = (o: ApiPendingOrder) =>
    tableMap.current.get(o.tableId) ?? o.tableNumber ?? o.tableId;

  const accepted  = orders.filter(o => o.status.toUpperCase() === 'ACCEPTED').length;
  const preparing = orders.filter(o => o.status.toUpperCase() === 'PREPARING').length;
  const ready     = orders.filter(o => o.status.toUpperCase() === 'READY').length;

  if (loading) return <LoadingScreen message="Loading active orders…" />;
  if (error)   return <ErrorScreen error={error} onRetry={() => load()} />;

  // ─── Content ───────────────────────────────────────────────────────────────
  return (
    <SafeAreaView style={s.safe}>
      <ScrollView
        style={s.scroll}
        contentContainerStyle={s.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => { setRefreshing(true); load(true); }}
            tintColor={colors.accent}
            colors={[colors.accent]}
          />
        }
      >
        {/* Header */}
        <View style={s.header}>
          <Text style={s.title}>Active Orders</Text>
          <Text style={s.subtitle}>Pull to refresh · auto-updates every 30s</Text>
        </View>

        {/* Stats */}
        <View style={s.statsRow}>
          <View style={[s.statCard, { backgroundColor: 'rgba(139,92,246,0.1)', borderColor: 'rgba(139,92,246,0.3)' }]}>
            <Text style={[s.statCount, { color: '#8B5CF6' }]}>{accepted}</Text>
            <Text style={s.statLabel}>Accepted</Text>
          </View>
          <View style={[s.statCard, { backgroundColor: 'rgba(245,158,11,0.1)', borderColor: 'rgba(245,158,11,0.3)' }]}>
            <Text style={[s.statCount, { color: '#F59E0B' }]}>{preparing}</Text>
            <Text style={s.statLabel}>Preparing</Text>
          </View>
          <View style={[s.statCard, { backgroundColor: 'rgba(34,197,94,0.1)', borderColor: 'rgba(34,197,94,0.3)' }]}>
            <Text style={[s.statCount, { color: '#22C55E' }]}>{ready}</Text>
            <Text style={s.statLabel}>Ready</Text>
          </View>
        </View>

        {orders.length === 0 && (
          <EmptyState emoji="🍳" title="Kitchen is clear" subtitle="No orders in progress right now" />
        )}

        {/* Order cards */}
        <View style={s.list}>
          {orders.map(order => {
            const statusUp   = order.status.toUpperCase() as OrderStatus;
            const currentIdx = STEP_INDEX[statusUp] ?? 1;
            const isAccepted  = statusUp === 'ACCEPTED';
            const isReady     = statusUp === 'READY';
            const isServed    = statusUp === 'SERVED';
            const isAdvancing = advancing.has(order.id);

            return (
              <View key={order.id} style={s.card}>
                {/* Card header */}
                <View style={s.cardTop}>
                  <View style={s.cardTopLeft}>
                    <View style={s.tableChip}>
                      <Text style={s.tableNumber}>{tableLabel(order)}</Text>
                    </View>
                    <View>
                      <Text style={s.orderId}>{order.id}</Text>
                      <Text style={s.meta}>{toTimeAgo(order.createdAt)}</Text>
                    </View>
                  </View>
                  <View style={[s.statusPill, {
                    backgroundColor: (ITEM_STATUS_COLOR[statusUp] ?? ITEM_STATUS_COLOR.PREPARING).bg,
                    borderColor: (ITEM_STATUS_COLOR[statusUp] ?? ITEM_STATUS_COLOR.PREPARING).color + '55',
                  }]}>
                    <Text style={[s.statusPillText, {
                      color: (ITEM_STATUS_COLOR[statusUp] ?? ITEM_STATUS_COLOR.PREPARING).color,
                    }]}>{statusUp}</Text>
                  </View>
                </View>

                {/* Timeline */}
                <View style={s.timelineWrap}>
                  <View style={s.dotRow}>
                    {TIMELINE_STEPS.map((step, idx) => {
                      const filled = idx <= currentIdx;
                      const active = idx === currentIdx;
                      const isLast = idx === TIMELINE_STEPS.length - 1;
                      return (
                        <React.Fragment key={step.key}>
                          <View style={[s.dot, filled && s.dotFilled, active && s.dotActive]} />
                          {!isLast && (
                            <View style={[s.connector, idx < currentIdx && s.connectorFilled]} />
                          )}
                        </React.Fragment>
                      );
                    })}
                  </View>
                  <View style={s.labelRow}>
                    {TIMELINE_STEPS.map((step, idx) => (
                      <Text key={step.key} style={[
                        s.stepLabel,
                        idx <= currentIdx && s.stepLabelFilled,
                        idx === currentIdx && s.stepLabelActive,
                      ]}>
                        {step.label}
                      </Text>
                    ))}
                  </View>
                </View>

                <View style={s.divider} />

                {/* Items */}
                <View style={s.itemList}>
                  {order.items.map(item => {
                    const cfg = ITEM_STATUS_COLOR[item.status.toUpperCase()] ?? ITEM_STATUS_COLOR.PREPARING;
                    return (
                      <View key={item.id} style={s.itemRow}>
                        <Image source={{ uri: item.imageUrl }} style={s.itemImg} />
                        <View style={s.itemInfo}>
                          <Text style={s.itemName}>{item.menuItemName}</Text>
                          <Text style={s.itemPrice}>×{item.quantity} · ${item.totalPrice.toFixed(2)}</Text>
                        </View>
                        <View style={[s.itemBadge, { backgroundColor: cfg.bg, borderColor: cfg.color + '55' }]}>
                          <Text style={[s.itemBadgeText, { color: cfg.color }]}>
                            {item.status.charAt(0) + item.status.slice(1).toLowerCase()}
                          </Text>
                        </View>
                      </View>
                    );
                  })}
                </View>

                {/* Action */}
                {!isServed && (
                  <TouchableOpacity
                    style={[s.actionBtn, isAdvancing && s.actionBtnDisabled]}
                    onPress={() => handleAdvance(order)}
                    disabled={isAdvancing}
                    activeOpacity={0.8}
                  >
                    {isAdvancing
                      ? <ActivityIndicator size="small" color="#fff" />
                      : <Text style={s.actionBtnText}>
                          {isReady ? 'Mark Served' : isAccepted ? 'Mark Preparing' : 'Mark Ready'}
                        </Text>
                    }
                  </TouchableOpacity>
                )}

                {isServed && (
                  <View style={s.servedBanner}>
                    <Text style={s.servedText}>Served ✓</Text>
                  </View>
                )}
              </View>
            );
          })}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

// ─── Styles ────────────────────────────────────────────────────────────────

const makeStyles = (c: Colors, bottomPad = 96) => StyleSheet.create({
  safe:    { flex: 1, backgroundColor: c.bg },
  scroll:  { flex: 1 },
  content: { padding: 14, paddingBottom: bottomPad },
  header:   { marginTop: 6, marginBottom: 14, gap: 3 },
  title:    { fontSize: 22, fontWeight: '700', color: c.text, letterSpacing: 0.1 },
  subtitle: { fontSize: 12, color: c.textSub, fontWeight: '500' },

  statsRow: { flexDirection: 'row', gap: 8, marginBottom: 14 },
  statCard: { flex: 1, borderRadius: 14, padding: 11, alignItems: 'center', gap: 3, borderWidth: 1 },
  statCount:{ fontSize: 22, fontWeight: '800' },
  statLabel:{ fontSize: 9, color: c.textSub, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.8 },

  list: { gap: 12 },
  card: {
    backgroundColor: c.card, borderRadius: 20,
    padding: 14, borderWidth: 1, borderColor: c.cardBorderStrong, gap: 12,
  },
  cardTop:     { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  cardTopLeft: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  tableChip: {
    backgroundColor: c.accent, borderRadius: 10,
    paddingHorizontal: 8, paddingVertical: 5,
  },
  tableNumber: { color: '#fff', fontSize: 14, fontWeight: '800', letterSpacing: 0.3 },
  orderId:     { color: c.text, fontSize: 12, fontWeight: '700' },
  meta:        { color: c.textSub, fontSize: 10, fontWeight: '500', marginTop: 1 },
  statusPill:  { borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3, borderWidth: 1 },
  statusPillText: { fontSize: 10, fontWeight: '800', letterSpacing: 0.6 },

  timelineWrap: { gap: 5 },
  dotRow:       { flexDirection: 'row', alignItems: 'center' },
  dot:          { width: 10, height: 10, borderRadius: 5, backgroundColor: c.cardBorder },
  dotFilled:    { backgroundColor: c.accent },
  dotActive:    { backgroundColor: c.bg, borderWidth: 2, borderColor: c.accent },
  connector:       { flex: 1, height: 2, backgroundColor: c.cardBorder },
  connectorFilled: { backgroundColor: c.accent },
  labelRow:        { flexDirection: 'row', justifyContent: 'space-between' },
  stepLabel:       { flex: 1, textAlign: 'center', fontSize: 9, color: c.textMuted, fontWeight: '600' },
  stepLabelFilled: { color: c.textSub },
  stepLabelActive: { color: c.accent, fontWeight: '700' },

  divider:  { height: 1, backgroundColor: c.divider },
  itemList: { gap: 8 },
  itemRow:  { flexDirection: 'row', alignItems: 'center', gap: 10 },
  itemImg:  { width: 38, height: 38, borderRadius: 8, backgroundColor: c.cardBorder },
  itemInfo: { flex: 1, gap: 2 },
  itemName: { color: c.text, fontSize: 12, fontWeight: '600' },
  itemPrice:{ color: c.textSub, fontSize: 11, fontWeight: '500' },
  itemBadge:{ borderRadius: 6, paddingHorizontal: 6, paddingVertical: 2, borderWidth: 1 },
  itemBadgeText: { fontSize: 10, fontWeight: '700' },

  actionBtn: {
    backgroundColor: c.accent, borderRadius: 12,
    paddingVertical: 10, alignItems: 'center',
  },
  actionBtnDisabled: { opacity: 0.6 },
  actionBtnText:     { color: '#fff', fontSize: 13, fontWeight: '700' },

  servedBanner: {
    backgroundColor: c.successBg, borderRadius: 12,
    paddingVertical: 8, alignItems: 'center',
    borderWidth: 1, borderColor: c.successBorder,
  },
  servedText: { color: c.success, fontSize: 11, fontWeight: '700', letterSpacing: 0.2 },
});
