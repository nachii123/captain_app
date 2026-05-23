import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  Image,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { EmptyState, ErrorScreen, LoadingScreen } from '@/components/ScreenFeedback';
import { fetchSessionOrders, type ApiPendingOrder } from '@/lib/captainApi';
import { toTimeAgo } from '@/lib/timeUtils';
import { useTheme, type Colors } from '@/lib/theme';
import { IconSymbol } from '@/components/ui/icon-symbol';

// ─── Item status config ────────────────────────────────────────────────────

const ITEM_STATUS: Record<string, { label: string; color: string; bg: string }> = {
  PENDING:    { label: 'Pending',    color: '#3B82F6', bg: 'rgba(59,130,246,0.12)'  },
  PREPARING:  { label: 'Preparing',  color: '#F59E0B', bg: 'rgba(245,158,11,0.12)'  },
  READY:      { label: 'Ready',      color: '#22C55E', bg: 'rgba(34,197,94,0.12)'   },
  SERVED:     { label: 'Served',     color: '#6B7280', bg: 'rgba(107,114,128,0.12)' },
};

const ORDER_STATUS: Record<string, { label: string; color: string }> = {
  PENDING:    { label: 'Pending',    color: '#3B82F6' },
  PREPARING:  { label: 'Preparing',  color: '#F59E0B' },
  READY:      { label: 'Ready',      color: '#22C55E' },
  SERVED:     { label: 'Served',     color: '#6B7280' },
};

// ─── Screen ────────────────────────────────────────────────────────────────

export default function CustomerDetailsScreen() {
  const { sessionId, tableNumber } = useLocalSearchParams<{
    tableId: string;
    sessionId: string;
    tableNumber: string;
  }>();
  const router = useRouter();
  const { colors } = useTheme();
  const s = makeStyles(colors);

  const [orders, setOrders]       = useState<ApiPendingOrder[]>([]);
  const [loading, setLoading]     = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError]         = useState<string | null>(null);

  const load = async (silent = false) => {
    if (!sessionId) { setLoading(false); return; }
    if (!silent) setLoading(true);
    setError(null);
    try {
      const data = await fetchSessionOrders(sessionId);
      setOrders(data);
    } catch (e: any) {
      setError(e?.message ?? 'Failed to load orders');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => { load(); }, [sessionId]);

  const grandTotal   = orders.reduce((sum, o) => sum + o.totalAmount, 0);
  const totalItems   = orders.reduce((sum, o) => sum + o.items.length, 0);
  const displayName  = decodeURIComponent(tableNumber ?? '');

  // Derive customer info from the first order (all orders share the same customer)
  const firstOrder   = orders[0];
  const customerName = firstOrder?.customerName ?? '—';
  const customerPhone = firstOrder?.customerMobile ?? '—';
  const sessionStart = orders.length > 0
    ? new Date(Math.min(...orders.map(o => new Date(o.createdAt).getTime())))
    : null;
  const sessionStartStr = sessionStart
    ? sessionStart.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    : '—';

  const headerJSX = (
    <View style={s.header}>
      <TouchableOpacity style={s.backBtn} onPress={() => router.back()} activeOpacity={0.45}>
        <IconSymbol name="chevron.left" size={22} color={colors.text} />
      </TouchableOpacity>
      <Text style={s.headerTitle}>Customer Details</Text>
      <View style={s.tableTag}><Text style={s.tableTagText}>{displayName}</Text></View>
    </View>
  );

  if (loading) return <LoadingScreen message="Loading orders…">{headerJSX}</LoadingScreen>;
  if (error)   return <ErrorScreen error={error} onRetry={() => load()}>{headerJSX}</ErrorScreen>;

  if (orders.length === 0) {
    return (
      <SafeAreaView style={s.safe}>
        {headerJSX}
        <EmptyState emoji="🍽️" title="No orders yet" subtitle="No orders for this session" />
      </SafeAreaView>
    );
  }

  // ─── Content ──────────────────────────────────────────────────────────────
  return (
    <SafeAreaView style={s.safe}>
      <View style={s.header}>
        <TouchableOpacity style={s.backBtn} onPress={() => router.back()} activeOpacity={0.45}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
          <IconSymbol name="chevron.left" size={22} color={colors.text} />
        </TouchableOpacity>
        <Text style={s.headerTitle}>Customer Details</Text>
        <View style={s.tableTag}><Text style={s.tableTagText}>{displayName}</Text></View>
      </View>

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
        {/* Customer info */}
        <Text style={s.sectionLabel}>CUSTOMER INFO</Text>
        <View style={s.card}>
          <View style={s.customerRow}>
            <View style={s.avatar}>
              <Text style={s.avatarInitial}>
                {customerName !== '—' ? customerName.charAt(0).toUpperCase() : '?'}
              </Text>
            </View>
            <View style={s.customerInfo}>
              <Text style={s.customerName}>{customerName}</Text>
              <Text style={s.customerPhone}>{customerPhone}</Text>
            </View>
          </View>
          <View style={s.divider} />
          <View style={s.infoGrid}>
            <View style={s.infoCell}>
              <Text style={s.infoLabel}>Table</Text>
              <Text style={s.infoValue}>{displayName}</Text>
            </View>
            <View style={[s.infoCell, s.infoCellBorder]}>
              <Text style={s.infoLabel}>Session Start</Text>
              <Text style={s.infoValue}>{sessionStartStr}</Text>
            </View>
            <View style={s.infoCell}>
              <Text style={s.infoLabel}>Orders</Text>
              <Text style={s.infoValue}>{orders.length}</Text>
            </View>
          </View>
        </View>

        {/* Session summary */}
        <Text style={s.sectionLabel}>SESSION SUMMARY</Text>
        <View style={s.summaryRow}>
          <View style={[s.summaryCard, { backgroundColor: colors.card, borderColor: colors.cardBorderStrong }]}>
            <Text style={s.summaryCount}>{orders.length}</Text>
            <Text style={s.summaryLabel}>Orders</Text>
          </View>
          <View style={[s.summaryCard, { backgroundColor: colors.card, borderColor: colors.cardBorderStrong }]}>
            <Text style={s.summaryCount}>{totalItems}</Text>
            <Text style={s.summaryLabel}>Items</Text>
          </View>
          <View style={[s.summaryCard, { backgroundColor: colors.card, borderColor: colors.cardBorderStrong }]}>
            <Text style={[s.summaryCount, { color: colors.accent }]}>${grandTotal.toFixed(2)}</Text>
            <Text style={s.summaryLabel}>Total</Text>
          </View>
        </View>

        {/* Orders */}
        {orders.map((order, idx) => {
          const statusCfg = ORDER_STATUS[order.status.toUpperCase()] ?? ORDER_STATUS.PENDING;
          return (
            <View key={order.id}>
              <View style={s.orderLabelRow}>
                <Text style={s.sectionLabel}>ORDER {idx + 1}</Text>
                <View style={[s.orderStatusPill, { backgroundColor: statusCfg.color + '22', borderColor: statusCfg.color + '55' }]}>
                  <Text style={[s.orderStatusText, { color: statusCfg.color }]}>{statusCfg.label.toUpperCase()}</Text>
                </View>
              </View>

              <View style={s.card}>
                {/* Order meta */}
                <View style={s.orderMeta}>
                  <Text style={s.orderMetaId}>{order.id}</Text>
                  <Text style={s.orderMetaTime}>{toTimeAgo(order.createdAt)}</Text>
                </View>

                <View style={s.divider} />

                {/* Items */}
                <View style={s.itemList}>
                  {order.items.map(item => {
                    const cfg = ITEM_STATUS[item.status.toUpperCase()] ?? ITEM_STATUS.PENDING;
                    return (
                      <View key={item.id} style={s.itemRow}>
                        <Image source={{ uri: item.imageUrl }} style={s.itemImg} />
                        <View style={s.itemInfo}>
                          <Text style={s.itemName}>{item.menuItemName}</Text>
                          <Text style={s.itemUnit}>${item.unitPrice.toFixed(2)} each</Text>
                          {item.notes ? <Text style={s.itemNotes}>{item.notes}</Text> : null}
                        </View>
                        <View style={s.itemRight}>
                          <Text style={s.itemQty}>×{item.quantity}</Text>
                          <View style={[s.itemStatusBadge, { backgroundColor: cfg.bg, borderColor: cfg.color + '55' }]}>
                            <Text style={[s.itemStatusText, { color: cfg.color }]}>{cfg.label}</Text>
                          </View>
                          <Text style={s.itemTotal}>${item.totalPrice.toFixed(2)}</Text>
                        </View>
                      </View>
                    );
                  })}
                </View>

                <View style={s.divider} />

                <View style={s.orderTotalRow}>
                  <Text style={s.orderTotalLabel}>Order Total</Text>
                  <Text style={s.orderTotalValue}>${order.totalAmount.toFixed(2)}</Text>
                </View>
              </View>
            </View>
          );
        })}

        {/* Grand total */}
        <View style={s.grandCard}>
          <Text style={s.grandLabel}>Grand Total</Text>
          <Text style={s.grandValue}>${grandTotal.toFixed(2)}</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

// ─── Styles ────────────────────────────────────────────────────────────────

const makeStyles = (c: Colors) => StyleSheet.create({
  safe:    { flex: 1, backgroundColor: c.bg },
  scroll:  { flex: 1 },
  content: { paddingHorizontal: 16, paddingTop: 8, paddingBottom: 32 },

  header: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 16, paddingTop: 12, paddingBottom: 10,
    gap: 10, borderBottomWidth: 1, borderBottomColor: c.divider,
  },
  backBtn: {
    width: 38, height: 38, borderRadius: 19,
    backgroundColor: c.btnSecondary,
    alignItems: 'center', justifyContent: 'center',
  },
  headerTitle: { flex: 1, color: c.text, fontSize: 17, fontWeight: '800', letterSpacing: 0.2 },
  tableTag: {
    backgroundColor: c.accent, borderRadius: 8,
    paddingHorizontal: 10, paddingVertical: 4,
  },
  tableTagText: { color: '#fff', fontSize: 12, fontWeight: '800', letterSpacing: 0.5 },

  sectionLabel: {
    color: c.textSub, fontSize: 11, fontWeight: '700',
    letterSpacing: 1.4, marginBottom: 8, marginTop: 16,
  },

  customerRow:   { flexDirection: 'row', alignItems: 'center', gap: 12 },
  avatar: {
    width: 46, height: 46, borderRadius: 23,
    backgroundColor: c.accentBg, borderWidth: 2, borderColor: c.accentBorder,
    alignItems: 'center', justifyContent: 'center',
  },
  avatarInitial: { color: c.accent, fontSize: 18, fontWeight: '800' },
  customerInfo:  { flex: 1, gap: 3 },
  customerName:  { color: c.text, fontSize: 15, fontWeight: '800' },
  customerPhone: { color: c.textSub, fontSize: 12, fontWeight: '500' },
  infoGrid:      { flexDirection: 'row' },
  infoCell:      { flex: 1, alignItems: 'center', gap: 3 },
  infoCellBorder:{ borderLeftWidth: 1, borderRightWidth: 1, borderColor: c.cardBorder },
  infoLabel:     { color: c.textSub, fontSize: 10, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.8 },
  infoValue:     { color: c.text, fontSize: 13, fontWeight: '800' },

  summaryRow: { flexDirection: 'row', gap: 8, marginTop: 0 },
  summaryCard: {
    flex: 1, borderRadius: 14, padding: 12,
    alignItems: 'center', gap: 4, borderWidth: 1,
  },
  summaryCount: { fontSize: 20, fontWeight: '800', color: c.text },
  summaryLabel: { fontSize: 10, color: c.textSub, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.8 },

  orderLabelRow: {
    flexDirection: 'row', alignItems: 'center',
    justifyContent: 'space-between', marginTop: 16, marginBottom: 8,
  },
  orderStatusPill: {
    borderRadius: 7, paddingHorizontal: 8, paddingVertical: 3, borderWidth: 1,
  },
  orderStatusText: { fontSize: 10, fontWeight: '800', letterSpacing: 0.8 },

  card: {
    backgroundColor: c.card, borderRadius: 16,
    padding: 14, borderWidth: 1, borderColor: c.cardBorderStrong, gap: 12,
  },
  divider: { height: 1, backgroundColor: c.divider },

  orderMeta:     { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  orderMetaId:   { color: c.textSub, fontSize: 12, fontWeight: '600' },
  orderMetaTime: { color: c.textSub, fontSize: 11, fontWeight: '500' },

  itemList: { gap: 12 },
  itemRow:  { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  itemImg:  { width: 42, height: 42, borderRadius: 8, backgroundColor: c.cardBorder },
  itemInfo: { flex: 1, gap: 2 },
  itemName:  { color: c.text, fontSize: 13, fontWeight: '600' },
  itemUnit:  { color: c.textSub, fontSize: 11, fontWeight: '500' },
  itemNotes: { color: c.textSub, fontSize: 10, fontStyle: 'italic' },
  itemRight: { alignItems: 'flex-end', gap: 4 },
  itemQty:   { color: c.accent, fontSize: 11, fontWeight: '700' },
  itemStatusBadge: {
    borderRadius: 6, paddingHorizontal: 6, paddingVertical: 2, borderWidth: 1,
  },
  itemStatusText: { fontSize: 10, fontWeight: '700' },
  itemTotal: { color: c.text, fontSize: 13, fontWeight: '700' },

  orderTotalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  orderTotalLabel: { color: c.textSub, fontSize: 12, fontWeight: '600' },
  orderTotalValue: { color: c.text, fontSize: 14, fontWeight: '800' },

  grandCard: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    backgroundColor: c.card, borderRadius: 16, padding: 16,
    borderWidth: 1, borderColor: c.accentBorder, marginTop: 16,
  },
  grandLabel: { color: c.text, fontSize: 14, fontWeight: '800' },
  grandValue: { color: c.accent, fontSize: 22, fontWeight: '800' },
});
