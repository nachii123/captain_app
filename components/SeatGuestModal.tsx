import React, { useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from 'react-native';
import { useTheme, type Colors } from '@/lib/theme';
import { createCaptainSession } from '@/lib/captainApi';
import { Counter } from '@/components/Counter';
import type { Table } from '@/data/mockData';

interface Props {
  visible: boolean;
  table: Table;
  onDismiss: () => void;
  onSessionCreated: () => void;
  onPlaceOrder: (sessionId: string, tableNumber: string) => void;
}

type Step = 'pick_pax' | 'loading' | 'success' | 'error';

export function SeatGuestModal({ visible, table, onDismiss, onSessionCreated, onPlaceOrder }: Props) {
  const { colors } = useTheme();
  const s = makeStyles(colors);

  const [pax,     setPax]     = useState(1);
  const [step,    setStep]    = useState<Step>('pick_pax');
  const [errMsg,  setErrMsg]  = useState('');
  const [session, setSession] = useState<{ id: string; tableNumber: string } | null>(null);

  const maxPax = table.capacity ?? 10;

  const handleDismiss = () => {
    setStep('pick_pax');
    setPax(1);
    setErrMsg('');
    setSession(null);
    onDismiss();
  };

  const handleCreate = async () => {
    setStep('loading');
    try {
      const res = await createCaptainSession(table.id, pax);
      if (!res.sessionCreated) {
        setErrMsg(res.message ?? 'Table is already occupied.');
        setStep('error');
        return;
      }
      setSession({ id: res.id, tableNumber: res.tableNumber ?? table.number });
      setStep('success');
      onSessionCreated();
    } catch (e: any) {
      setErrMsg(e?.message ?? 'Failed to create session.');
      setStep('error');
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={handleDismiss}
      statusBarTranslucent
    >
      <TouchableWithoutFeedback onPress={handleDismiss}>
        <View style={s.backdrop} />
      </TouchableWithoutFeedback>

      <View style={s.sheet}>
        {/* Handle */}
        <View style={s.handle} />

        {/* Header */}
        <View style={s.header}>
          <View style={s.tableChip}>
            <Text style={s.tableChipTxt}>{table.number}</Text>
          </View>
          <Text style={s.title}>Seat Guest</Text>
          <Text style={s.sub}>{table.capacity} seat capacity</Text>
        </View>

        {/* ── Pick Pax ── */}
        {step === 'pick_pax' && (
          <>
            <Text style={s.fieldLabel}>Number of Guests</Text>
            <Counter value={pax} onChange={setPax} min={1} max={maxPax} size="lg" />
            <Text style={s.hint}>Max {maxPax} guests</Text>
            <TouchableOpacity style={s.primaryBtn} onPress={handleCreate} activeOpacity={0.85}>
              <Text style={s.primaryBtnTxt}>Create Session</Text>
            </TouchableOpacity>
            <TouchableOpacity style={s.ghostBtn} onPress={handleDismiss} activeOpacity={0.7}>
              <Text style={s.ghostBtnTxt}>Cancel</Text>
            </TouchableOpacity>
          </>
        )}

        {/* ── Loading ── */}
        {step === 'loading' && (
          <View style={s.centered}>
            <ActivityIndicator size="large" color={colors.accent} />
            <Text style={s.loadingTxt}>Creating session…</Text>
          </View>
        )}

        {/* ── Success ── */}
        {step === 'success' && session && (
          <>
            <View style={s.successBadge}>
              <Text style={s.successIcon}>✓</Text>
              <Text style={s.successTxt}>
                Session created for Table {session.tableNumber} · {pax} guest{pax !== 1 ? 's' : ''}
              </Text>
            </View>
            <TouchableOpacity
              style={s.primaryBtn}
              onPress={() => {
                handleDismiss();
                onPlaceOrder(session.id, session.tableNumber);
              }}
              activeOpacity={0.85}
            >
              <Text style={s.primaryBtnTxt}>Place Guest Order</Text>
            </TouchableOpacity>
            <TouchableOpacity style={s.ghostBtn} onPress={handleDismiss} activeOpacity={0.7}>
              <Text style={s.ghostBtnTxt}>Done (order later)</Text>
            </TouchableOpacity>
          </>
        )}

        {/* ── Error ── */}
        {step === 'error' && (
          <>
            <View style={s.errorBadge}>
              <Text style={s.errorTxt}>{errMsg}</Text>
            </View>
            <TouchableOpacity style={s.primaryBtn} onPress={() => setStep('pick_pax')} activeOpacity={0.85}>
              <Text style={s.primaryBtnTxt}>Try Again</Text>
            </TouchableOpacity>
            <TouchableOpacity style={s.ghostBtn} onPress={handleDismiss} activeOpacity={0.7}>
              <Text style={s.ghostBtnTxt}>Cancel</Text>
            </TouchableOpacity>
          </>
        )}
      </View>
    </Modal>
  );
}

const makeStyles = (c: Colors) => StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.55)',
  },
  sheet: {
    backgroundColor: c.bg,
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    paddingHorizontal: 20,
    paddingBottom: 36,
    paddingTop: 10,
    borderTopWidth: 1,
    borderColor: c.cardBorder,
  },
  handle: {
    width: 38, height: 4, borderRadius: 2,
    backgroundColor: c.divider,
    alignSelf: 'center',
    marginBottom: 16,
  },
  header:    { alignItems: 'center', marginBottom: 22, gap: 4 },
  tableChip: {
    backgroundColor: c.accent,
    borderRadius: 8,
    paddingHorizontal: 12, paddingVertical: 5,
    marginBottom: 4,
  },
  tableChipTxt: { color: '#fff', fontSize: 14, fontWeight: '800', letterSpacing: 0.5 },
  title:  { color: c.text,    fontSize: 18, fontWeight: '800' },
  sub:    { color: c.textSub, fontSize: 12, fontWeight: '500' },

  fieldLabel: { color: c.text, fontSize: 13, fontWeight: '700', marginBottom: 10 },

  hint: { color: c.textSub, fontSize: 11, fontWeight: '500', textAlign: 'center', marginBottom: 20 },

  primaryBtn: {
    backgroundColor: c.accent, borderRadius: 12,
    paddingVertical: 13, alignItems: 'center', marginBottom: 10,
  },
  primaryBtnTxt: { color: '#fff', fontSize: 14, fontWeight: '800', letterSpacing: 0.3 },
  ghostBtn: {
    borderRadius: 12, paddingVertical: 11,
    alignItems: 'center', borderWidth: 1, borderColor: c.cardBorder,
  },
  ghostBtnTxt: { color: c.textSub, fontSize: 13, fontWeight: '600' },

  centered:   { alignItems: 'center', paddingVertical: 32, gap: 14 },
  loadingTxt: { color: c.textSub, fontSize: 13, fontWeight: '500' },

  successBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: c.successBg,
    borderRadius: 12, padding: 14,
    borderWidth: 1, borderColor: c.successBorder,
    marginBottom: 20,
  },
  successIcon: { fontSize: 20, color: '#22C55E' },
  successTxt:  { flex: 1, color: c.text, fontSize: 13, fontWeight: '600', lineHeight: 18 },

  errorBadge: {
    backgroundColor: c.dangerBg,
    borderRadius: 12, padding: 14,
    borderWidth: 1, borderColor: 'rgba(239,68,68,0.35)',
    marginBottom: 20,
  },
  errorTxt: { color: c.danger, fontSize: 13, fontWeight: '600', lineHeight: 18 },
});
