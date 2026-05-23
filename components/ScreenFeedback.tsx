import React from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '@/lib/theme';

// ─── LoadingScreen ─────────────────────────────────────────────────────────

interface LoadingScreenProps {
  message?: string;
  children?: React.ReactNode; // optional header to show above spinner
}

export function LoadingScreen({ message = 'Loading…', children }: LoadingScreenProps) {
  const { colors } = useTheme();
  return (
    <SafeAreaView style={[s.safe, { backgroundColor: colors.bg }]}>
      {children}
      <View style={s.center}>
        <ActivityIndicator size="large" color={colors.accent} />
        <Text style={[s.message, { color: colors.textSub }]}>{message}</Text>
      </View>
    </SafeAreaView>
  );
}

// ─── ErrorScreen ───────────────────────────────────────────────────────────

interface ErrorScreenProps {
  error: string;
  onRetry: () => void;
  children?: React.ReactNode; // optional header
}

export function ErrorScreen({ error, onRetry, children }: ErrorScreenProps) {
  const { colors } = useTheme();
  return (
    <SafeAreaView style={[s.safe, { backgroundColor: colors.bg }]}>
      {children}
      <View style={s.center}>
        <Text style={s.emoji}>⚠️</Text>
        <Text style={[s.message, { color: colors.textSub }]}>{error}</Text>
        <TouchableOpacity
          style={[s.retryBtn, { backgroundColor: colors.accent }]}
          onPress={onRetry}
          activeOpacity={0.8}
        >
          <Text style={s.retryTxt}>Try Again</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

// ─── EmptyState ────────────────────────────────────────────────────────────

interface EmptyStateProps {
  emoji: string;
  title: string;
  subtitle?: string;
}

export function EmptyState({ emoji, title, subtitle }: EmptyStateProps) {
  const { colors } = useTheme();
  return (
    <View style={s.empty}>
      <Text style={s.emoji}>{emoji}</Text>
      <Text style={[s.emptyTitle, { color: colors.text }]}>{title}</Text>
      {subtitle && <Text style={[s.emptySub, { color: colors.textSub }]}>{subtitle}</Text>}
    </View>
  );
}

// ─── Styles ────────────────────────────────────────────────────────────────

const s = StyleSheet.create({
  safe:     { flex: 1 },
  center:   { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 14 },
  message:  { fontSize: 13, fontWeight: '500', textAlign: 'center', paddingHorizontal: 32 },
  emoji:    { fontSize: 36 },
  retryBtn: { borderRadius: 10, paddingHorizontal: 24, paddingVertical: 10 },
  retryTxt: { color: '#fff', fontSize: 13, fontWeight: '700' },
  empty:    { alignItems: 'center', paddingTop: 64, gap: 10 },
  emptyTitle:{ fontSize: 17, fontWeight: '700' },
  emptySub:  { fontSize: 13 },
});
