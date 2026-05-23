import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { StatusBadge } from '@/components/StatusBadge';
import { useTheme, type Colors } from '@/lib/theme';
import type { Table } from '@/data/mockData';

interface TableCardProps {
  table: Table;
  onPress?: (table: Table) => void;
  onViewCustomer?: (table: Table) => void;
  onAcknowledgeBill?: () => void;
  onAcknowledgeWaiter?: () => void;
  onSeatGuest?: () => void;
  onPlaceGuestOrder?: () => void;
}

const BORDER: Record<string, string> = {
  available: 'rgba(34,197,94,0.35)',
  occupied:  'rgba(239,68,68,0.35)',
  reserved:  'rgba(245,158,11,0.35)',
};

export function TableCard({ table, onPress, onViewCustomer, onAcknowledgeBill, onAcknowledgeWaiter, onSeatGuest, onPlaceGuestOrder }: TableCardProps) {
  const { colors } = useTheme();
  const s = makeStyles(colors);
  const isOccupied = table.status === 'occupied' && table.orderId != null;
  const isInactive = table.active === false;

  return (
    <TouchableOpacity
      style={[s.card, { borderColor: BORDER[table.status] }, isInactive && s.cardInactive]}
      onPress={() => !isInactive && onPress?.(table)}
      activeOpacity={isInactive ? 1 : 0.72}
    >
      <View style={s.header}>
        <Text style={[s.number, isInactive && s.textDim]}>{table.number}</Text>
        <View style={s.headerRight}>
          {isInactive ? (
            <View style={s.inactiveBadge}>
              <Text style={s.inactiveBadgeText}>Inactive</Text>
            </View>
          ) : (
            <>
              {table.billRequested && (
                <TouchableOpacity style={s.alertBill} onPress={onAcknowledgeBill} activeOpacity={0.75}>
                  <Text style={s.alertIcon}>💰</Text>
                </TouchableOpacity>
              )}
              {table.waiterCalled && (
                <TouchableOpacity style={s.alertWaiter} onPress={onAcknowledgeWaiter} activeOpacity={0.75}>
                  <Text style={s.alertIcon}>🔔</Text>
                </TouchableOpacity>
              )}
              <StatusBadge status={table.status} size="sm" />
            </>
          )}
        </View>
      </View>

      <View style={s.footer}>
        <Text style={s.capacity}>
          {table.status === 'occupied' && table.guestCount != null
            ? `${table.guestCount} / ${table.capacity} guests`
            : `${table.capacity} seats`}
        </Text>
        {(table.pendingOrderCount ?? 0) > 0 && (
          <View style={s.pendingBadge}>
            <Text style={s.pendingText}>{table.pendingOrderCount} pending</Text>
          </View>
        )}
      </View>

      {isOccupied && (
        <TouchableOpacity
          style={s.detailsBtn}
          onPress={() => onViewCustomer?.(table)}
          activeOpacity={0.75}
        >
          <Text style={s.detailsBtnText}>Customer Details</Text>
        </TouchableOpacity>
      )}

      {!isInactive && table.status === 'available' && onSeatGuest && (
        <TouchableOpacity style={s.seatBtn} onPress={onSeatGuest} activeOpacity={0.75}>
          <Text style={s.seatBtnText}>+ Seat Guest</Text>
        </TouchableOpacity>
      )}

      {onPlaceGuestOrder && (
        <TouchableOpacity style={s.guestOrderBtn} onPress={onPlaceGuestOrder} activeOpacity={0.75}>
          <Text style={s.guestOrderBtnText}>Place Guest Order</Text>
        </TouchableOpacity>
      )}
    </TouchableOpacity>
  );
}

const makeStyles = (c: Colors) => StyleSheet.create({
  card: {
    backgroundColor: c.card,
    borderRadius: 14,
    padding: 11,
    borderWidth: 1,
    gap: 10,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  alertBill: {
    backgroundColor: 'rgba(245,158,11,0.18)',
    borderRadius: 7,
    padding: 3,
    borderWidth: 1,
    borderColor: 'rgba(245,158,11,0.45)',
  },
  alertWaiter: {
    backgroundColor: 'rgba(59,130,246,0.18)',
    borderRadius: 7,
    padding: 3,
    borderWidth: 1,
    borderColor: 'rgba(59,130,246,0.45)',
  },
  alertIcon: { fontSize: 13 },
  number: {
    fontSize: 17,
    fontWeight: '800',
    color: c.text,
    letterSpacing: 0.5,
  },
  footer: { gap: 3 },
  capacity: {
    fontSize: 11,
    color: c.textSub,
    fontWeight: '500',
  },
  orderId: {
    fontSize: 10,
    color: c.accent,
    fontWeight: '600',
  },
  detailsBtn: {
    backgroundColor: c.accentBg,
    borderRadius: 8,
    paddingVertical: 5,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: c.accentBorder,
  },
  detailsBtnText: {
    color: c.accent,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  pendingBadge: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(59,130,246,0.15)',
    borderRadius: 6,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderWidth: 1,
    borderColor: 'rgba(59,130,246,0.35)',
  },
  pendingText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#3B82F6',
  },
  cardInactive: {
    opacity: 0.45,
    borderColor: 'rgba(150,150,150,0.25)',
  },
  textDim: {
    color: c.textSub,
  },
  inactiveBadge: {
    backgroundColor: 'rgba(150,150,150,0.15)',
    borderRadius: 6,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderWidth: 1,
    borderColor: 'rgba(150,150,150,0.3)',
  },
  inactiveBadgeText: {
    fontSize: 9,
    fontWeight: '700',
    color: c.textSub,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  seatBtn: {
    backgroundColor: c.successBg,
    borderRadius: 8,
    paddingVertical: 5,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: c.successBorder,
  },
  seatBtnText: {
    color: c.success,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  guestOrderBtn: {
    backgroundColor: c.accentBg,
    borderRadius: 8,
    paddingVertical: 5,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: c.accentBorder,
  },
  guestOrderBtnText: {
    color: c.accent,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
});
