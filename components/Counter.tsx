import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useTheme } from '@/lib/theme';

interface CounterProps {
  value: number;
  onChange: (next: number) => void;
  min?: number;
  max?: number;
  /** 'lg' — large centered display (guest count forms)
   *  'sm' — compact inline row (item quantity in lists) */
  size?: 'lg' | 'sm';
}

export function Counter({ value, onChange, min = 0, max = 99, size = 'sm' }: CounterProps) {
  const { colors } = useTheme();
  const atMin = value <= min;
  const atMax = value >= max;

  if (size === 'lg') {
    return (
      <View style={[lg.row, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
        <TouchableOpacity
          style={[lg.btn, { backgroundColor: atMin ? 'transparent' : colors.accentBg }]}
          onPress={() => !atMin && onChange(value - 1)}
          disabled={atMin}
          activeOpacity={0.7}
        >
          <Text style={[lg.btnTxt, { color: atMin ? colors.textMuted : colors.accent }]}>−</Text>
        </TouchableOpacity>

        <View style={lg.display}>
          <Text style={[lg.num, { color: colors.text }]}>{value}</Text>
          <Text style={[lg.lbl, { color: colors.textSub }]}>guest{value !== 1 ? 's' : ''}</Text>
        </View>

        <TouchableOpacity
          style={[lg.btn, { backgroundColor: atMax ? 'transparent' : colors.accentBg }]}
          onPress={() => !atMax && onChange(value + 1)}
          disabled={atMax}
          activeOpacity={0.7}
        >
          <Text style={[lg.btnTxt, { color: atMax ? colors.textMuted : colors.accent }]}>+</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // size === 'sm'
  return (
    <View style={[sm.row, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
      <TouchableOpacity
        style={[sm.btn, { backgroundColor: atMin ? 'transparent' : colors.dangerBg }]}
        onPress={() => !atMin && onChange(value - 1)}
        disabled={atMin}
        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        activeOpacity={0.7}
      >
        <Text style={[sm.minusTxt, { color: atMin ? colors.textMuted : colors.danger }]}>−</Text>
      </TouchableOpacity>

      <Text style={[sm.val, { color: value > 0 ? colors.text : colors.textSub }]}>{value}</Text>

      <TouchableOpacity
        style={[sm.btn, { backgroundColor: colors.accentBg }]}
        onPress={() => !atMax && onChange(value + 1)}
        disabled={atMax}
        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        activeOpacity={0.7}
      >
        <Text style={[sm.plusTxt, { color: colors.accent }]}>+</Text>
      </TouchableOpacity>
    </View>
  );
}

const lg = StyleSheet.create({
  row:     { flexDirection: 'row', alignItems: 'center', borderRadius: 12, borderWidth: 1, overflow: 'hidden' },
  btn:     { width: 52, height: 52, alignItems: 'center', justifyContent: 'center' },
  btnTxt:  { fontSize: 22, fontWeight: '700' },
  display: { flex: 1, alignItems: 'center' },
  num:     { fontSize: 26, fontWeight: '800' },
  lbl:     { fontSize: 11, fontWeight: '600', marginTop: 1 },
});

const sm = StyleSheet.create({
  row:      { flexDirection: 'row', alignItems: 'center', borderRadius: 8, borderWidth: 1, overflow: 'hidden' },
  btn:      { width: 32, height: 32, alignItems: 'center', justifyContent: 'center' },
  minusTxt: { fontSize: 17, fontWeight: '700', lineHeight: 20 },
  plusTxt:  { fontSize: 17, fontWeight: '700', lineHeight: 20 },
  val:      { width: 26, textAlign: 'center', fontSize: 13, fontWeight: '700' },
});
