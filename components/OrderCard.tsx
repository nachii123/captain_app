import React from 'react';
import { ActivityIndicator, View, Text, StyleSheet } from 'react-native';
import { StatusBadge } from '@/components/StatusBadge';
import { Button } from '@/components/Button';
import { useTheme, type Colors } from '@/lib/theme';
import type { Order } from '@/data/mockData';

const MAX_VISIBLE = 2;

interface OrderCardProps {
  order: Order;
  acceptLoading?: boolean;
  onAccept?: () => void;
  onReject?: () => void;
  onModify?: () => void;
}

export function OrderCard({ order, acceptLoading = false, onAccept, onReject, onModify }: OrderCardProps) {
  const { colors } = useTheme();
  const s = makeStyles(colors);
  const visibleItems = order.items.slice(0, MAX_VISIBLE);
  const extraCount   = order.items.length - MAX_VISIBLE;

  return (
    <View style={s.card}>
      {/* Header */}
      <View style={s.header}>
        <View style={s.headerLeft}>
          <View style={s.tableChip}>
            <Text style={s.tableNumber}>{order.tableNumber}</Text>
          </View>
          <Text style={s.guestCount}>{order.guestCount} guests</Text>
        </View>
        <View style={s.headerRight}>
          <StatusBadge status={order.status} size="sm" />
          <Text style={s.timeAgo}>{order.timeAgo}</Text>
        </View>
      </View>

      <View style={s.divider} />

      {/* Items */}
      <View style={s.items}>
        {visibleItems.map(item => (
          <View key={item.id} style={s.itemRow}>
            <Text style={s.qty}>{item.quantity}×</Text>
            <Text style={s.itemName}>{item.name}</Text>
            <Text style={s.itemPrice}>${(item.price * item.quantity).toFixed(2)}</Text>
          </View>
        ))}
        {extraCount > 0 && (
          <Text style={s.more}>+{extraCount} more item{extraCount > 1 ? 's' : ''}</Text>
        )}
      </View>

      {/* Total */}
      <View style={s.totalRow}>
        <Text style={s.totalLabel}>Order Total</Text>
        <Text style={s.totalAmount}>${order.total.toFixed(2)}</Text>
      </View>

      {/* Actions */}
      <View style={s.actions}>
        <Button label="Reject" variant="danger"  size="sm" onPress={onReject ?? (() => {})} disabled={acceptLoading} />
        <Button label="Modify" variant="outline" size="sm" onPress={onModify ?? (() => {})} disabled={acceptLoading} />
        {acceptLoading ? (
          <View style={s.acceptLoader}>
            <ActivityIndicator size="small" color="#ffffff" />
          </View>
        ) : (
          <Button label="Accept" variant="primary" size="sm" onPress={onAccept ?? (() => {})} />
        )}
      </View>
    </View>
  );
}

const makeStyles = (c: Colors) => StyleSheet.create({
  card: {
    backgroundColor: c.card,
    borderRadius: 16,
    padding: 13,
    borderWidth: 1,
    borderColor: c.cardBorderStrong,
    gap: 10,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  tableChip: {
    backgroundColor: c.accent,
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  tableNumber: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  guestCount: { color: c.textSub, fontSize: 12, fontWeight: '500' },
  headerRight: { alignItems: 'flex-end', gap: 4 },
  timeAgo:     { color: c.textSub, fontSize: 11, fontWeight: '500' },
  divider:     { height: 1, backgroundColor: c.divider },
  items:       { gap: 6 },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  qty:       { color: c.accent, fontSize: 12, fontWeight: '700', width: 20 },
  itemName:  { flex: 1, color: c.text, fontSize: 12, fontWeight: '500' },
  itemPrice: { color: c.textSub, fontSize: 12, fontWeight: '600' },
  more:      { color: c.accent, fontSize: 11, fontWeight: '600', marginTop: 2 },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: c.btnSecondary,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: c.cardBorder,
  },
  totalLabel: {
    color: c.textSub,
    fontSize: 11,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  totalAmount: { color: c.text, fontSize: 17, fontWeight: '800' },
  actions: {
    flexDirection: 'row',
    gap: 8,
    justifyContent: 'flex-end',
  },
  acceptLoader: {
    backgroundColor: c.accent,
    borderRadius: 7,
    paddingHorizontal: 10,
    paddingVertical: 6,
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 56,
  },
});
