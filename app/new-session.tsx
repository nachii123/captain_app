import React, { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { TABLES } from '@/data/mockData';
import { Counter } from '@/components/Counter';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { orderStore } from '@/lib/orderStore';
import { useTheme, type Colors } from '@/lib/theme';

export default function NewSessionScreen() {
  const router  = useRouter();
  const { tableId } = useLocalSearchParams<{ tableId: string }>();
  const { colors } = useTheme();
  const s = makeStyles(colors);

  const table = TABLES.find(t => t.id === tableId);

  const [guestName,  setGuestName]  = useState('');
  const [guestPhone, setGuestPhone] = useState('');
  const [guestCount, setGuestCount] = useState(1);

  const maxGuests = table?.capacity ?? 8;

  const handleStart = () => {
    if (!guestName.trim()) {
      Alert.alert('Customer name required', 'Please enter the customer name to start a session.');
      return;
    }
    if (!table) return;

    orderStore.setInput({
      table: {
        id:         table.id,
        number:     table.number,
        guestCount,
        guestName:  guestName.trim(),
        guestPhone: guestPhone.trim() || undefined,
      },
      order: null,
    });
    router.push('/menu');
  };

  if (!table) {
    return (
      <SafeAreaView style={s.safe}>
        <View style={s.center}>
          <Text style={s.errorTxt}>Table not found.</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={s.safe}>
      <KeyboardAvoidingView
        style={s.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={0}
      >
        {/* Header */}
        <View style={s.header}>
          <TouchableOpacity style={s.backBtn} onPress={() => router.back()} activeOpacity={0.45} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
            <IconSymbol name="chevron.left" size={22} color={colors.text} />
          </TouchableOpacity>
          <View style={s.headerCenter}>
            <Text style={s.headerTitle}>New Session</Text>
            <Text style={s.headerSub}>Enter customer details</Text>
          </View>
          <View style={s.tableChip}>
            <Text style={s.tableChipTxt}>{table.number}</Text>
          </View>
        </View>

        <ScrollView
          style={s.scroll}
          contentContainerStyle={s.content}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Table info card */}
          <View style={s.tableCard}>
            <View style={s.tableIconWrap}>
              <Text style={s.tableIcon}>🪑</Text>
            </View>
            <View style={s.tableCardInfo}>
              <Text style={s.tableCardTitle}>{table.number}</Text>
              <Text style={s.tableCardSub}>Capacity: {table.capacity} guests</Text>
            </View>
            <View style={s.availableBadge}>
              <Text style={s.availableTxt}>Available</Text>
            </View>
          </View>

          {/* Customer Name */}
          <View style={s.fieldGroup}>
            <Text style={s.fieldLabel}>Customer Name <Text style={s.required}>*</Text></Text>
            <TextInput
              style={s.input}
              placeholder="e.g. John Smith"
              placeholderTextColor={colors.textMuted}
              value={guestName}
              onChangeText={setGuestName}
              autoCapitalize="words"
              returnKeyType="next"
            />
          </View>

          {/* Phone */}
          <View style={s.fieldGroup}>
            <Text style={s.fieldLabel}>Phone Number <Text style={s.optional}>(optional)</Text></Text>
            <TextInput
              style={s.input}
              placeholder="e.g. +1 555 000 1234"
              placeholderTextColor={colors.textMuted}
              value={guestPhone}
              onChangeText={setGuestPhone}
              keyboardType="phone-pad"
              returnKeyType="done"
            />
          </View>

          {/* Guest Count */}
          <View style={s.fieldGroup}>
            <Text style={s.fieldLabel}>Number of Guests</Text>
            <Counter value={guestCount} onChange={setGuestCount} min={1} max={maxGuests} size="lg" />
            <Text style={s.capacityHint}>Max capacity: {maxGuests} guests</Text>
          </View>

          {/* Summary */}
          {guestName.trim().length > 0 && (
            <View style={s.summaryCard}>
              <Text style={s.summaryTitle}>Session Summary</Text>
              <View style={s.summaryRow}>
                <Text style={s.summaryLabel}>Table</Text>
                <Text style={s.summaryValue}>{table.number}</Text>
              </View>
              <View style={s.summaryRow}>
                <Text style={s.summaryLabel}>Customer</Text>
                <Text style={s.summaryValue}>{guestName.trim()}</Text>
              </View>
              {guestPhone.trim().length > 0 && (
                <View style={s.summaryRow}>
                  <Text style={s.summaryLabel}>Phone</Text>
                  <Text style={s.summaryValue}>{guestPhone.trim()}</Text>
                </View>
              )}
              <View style={s.summaryRow}>
                <Text style={s.summaryLabel}>Guests</Text>
                <Text style={s.summaryValue}>{guestCount}</Text>
              </View>
            </View>
          )}
        </ScrollView>

        {/* Start Button */}
        <View style={s.footer}>
          <TouchableOpacity
            style={[s.startBtn, !guestName.trim() && s.startBtnOff]}
            onPress={handleStart}
            activeOpacity={0.85}
          >
            <Text style={s.startBtnTxt}>Start Session & View Menu</Text>
            <Text style={s.startBtnSub}>{table.number} · {guestCount} guest{guestCount !== 1 ? 's' : ''}</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const makeStyles = (c: Colors) => StyleSheet.create({
  safe:  { flex: 1, backgroundColor: c.bg },
  flex:  { flex: 1 },
  center:{ flex: 1, alignItems: 'center', justifyContent: 'center' },
  errorTxt: { color: c.textSub, fontSize: 14 },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 10,
    gap: 10,
    borderBottomWidth: 1,
    borderBottomColor: c.divider,
  },
  backBtn: {
    width: 38, height: 38, borderRadius: 19,
    backgroundColor: c.btnSecondary,
    alignItems: 'center', justifyContent: 'center',
  },
  headerCenter: { flex: 1 },
  headerTitle:  { color: c.text, fontSize: 16, fontWeight: '800' },
  headerSub:    { color: c.textSub, fontSize: 12, fontWeight: '500', marginTop: 1 },
  tableChip: {
    backgroundColor: c.accent,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  tableChipTxt: { color: '#fff', fontSize: 12, fontWeight: '800', letterSpacing: 0.5 },

  scroll:  { flex: 1 },
  content: { padding: 14, gap: 14, paddingBottom: 20 },

  tableCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: c.card,
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: c.cardBorder,
    gap: 10,
  },
  tableIconWrap: {
    width: 40, height: 40, borderRadius: 10,
    backgroundColor: c.accentBg,
    alignItems: 'center', justifyContent: 'center',
  },
  tableIcon:     { fontSize: 20 },
  tableCardInfo: { flex: 1 },
  tableCardTitle:{ color: c.text, fontSize: 15, fontWeight: '800' },
  tableCardSub:  { color: c.textSub, fontSize: 12, fontWeight: '500', marginTop: 2 },
  availableBadge:{
    backgroundColor: c.successBg,
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: c.successBorder,
  },
  availableTxt: { color: c.success, fontSize: 11, fontWeight: '700', letterSpacing: 0.5 },

  fieldGroup: { gap: 6 },
  fieldLabel: { color: c.text, fontSize: 13, fontWeight: '700' },
  required:   { color: c.accent },
  optional:   { color: c.textSub, fontWeight: '500', fontSize: 12 },
  input: {
    backgroundColor: c.inputBg,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: c.inputBorder,
    paddingHorizontal: 14,
    paddingVertical: 10,
    color: c.text,
    fontSize: 14,
    fontWeight: '500',
  },

  capacityHint: { color: c.textSub, fontSize: 11, fontWeight: '500', marginTop: 2 },

  summaryCard: {
    backgroundColor: c.accentBg,
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: c.accentBorder,
    gap: 8,
  },
  summaryTitle: { color: c.accent, fontSize: 11, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 2 },
  summaryRow:   { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  summaryLabel: { color: c.textSub, fontSize: 12, fontWeight: '500' },
  summaryValue: { color: c.text, fontSize: 12, fontWeight: '700' },

  footer: {
    padding: 12,
    borderTopWidth: 1,
    borderTopColor: c.divider,
    backgroundColor: c.bg,
  },
  startBtn: {
    backgroundColor: c.accent,
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
    gap: 3,
  },
  startBtnOff:  { backgroundColor: c.accentBg },
  startBtnTxt:  { color: '#fff', fontSize: 14, fontWeight: '800', letterSpacing: 0.3 },
  startBtnSub:  { color: 'rgba(255,255,255,0.7)', fontSize: 11, fontWeight: '600' },
});
