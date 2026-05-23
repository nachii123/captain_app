import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import type { BadgeStatus } from '@/data/mockData';

interface Config {
  label: string;
  color: string;
  bg: string;
}

const STATUS_CONFIG: Record<string, Config> = {
  available: { label: 'Available', color: '#22C55E', bg: 'rgba(34,197,94,0.15)' },
  occupied:  { label: 'Occupied',  color: '#EF4444', bg: 'rgba(239,68,68,0.15)' },
  reserved:  { label: 'Reserved',  color: '#F59E0B', bg: 'rgba(245,158,11,0.15)' },
  incoming:  { label: 'Incoming',  color: '#3B82F6', bg: 'rgba(59,130,246,0.15)' },
  preparing: { label: 'Preparing', color: '#F59E0B', bg: 'rgba(245,158,11,0.15)' },
  ready:     { label: 'Ready',     color: '#22C55E', bg: 'rgba(34,197,94,0.15)' },
  served:    { label: 'Served',    color: '#6B7280', bg: 'rgba(107,114,128,0.15)' },
  cooking:   { label: 'Cooking',   color: '#F59E0B', bg: 'rgba(245,158,11,0.15)' },
  pending:   { label: 'Pending',   color: '#6B7280', bg: 'rgba(107,114,128,0.15)' },
};

interface StatusBadgeProps {
  status: BadgeStatus;
  size?: 'sm' | 'md';
}

export function StatusBadge({ status, size = 'md' }: StatusBadgeProps) {
  const cfg = STATUS_CONFIG[status] ?? STATUS_CONFIG.pending;
  const small = size === 'sm';

  return (
    <View style={[styles.badge, { backgroundColor: cfg.bg }, small && styles.badgeSm]}>
      <View style={[styles.dot, { backgroundColor: cfg.color }]} />
      <Text style={[styles.label, { color: cfg.color }, small && styles.labelSm]}>
        {cfg.label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 20,
    gap: 5,
  },
  badgeSm: {
    paddingHorizontal: 6,
    paddingVertical: 3,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 0.2,
  },
  labelSm: {
    fontSize: 10,
  },
});
