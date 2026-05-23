import { useRouter } from 'expo-router';
import { Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { clearSession, getCaptain, isLoggedIn } from '@/lib/auth';
import { useTheme, type Colors } from '@/lib/theme';

export default function ProfileScreen() {
  const router     = useRouter();
  const { colors, isDark, toggleTheme } = useTheme();
  const insets     = useSafeAreaInsets();
  const loggedIn   = isLoggedIn();
  const captain    = getCaptain();
  const s          = makeStyles(colors, insets.bottom + 80);

  const handleLogout = async () => {
    await clearSession();
    router.navigate('/');
  };

  return (
    <SafeAreaView style={s.safeArea}>
      <ScrollView contentContainerStyle={s.scrollContent} showsVerticalScrollIndicator={false}>

        {/* Profile card */}
        <View style={s.profileCard}>
          {loggedIn && (
            <TouchableOpacity style={s.logoutIconButton} onPress={handleLogout}>
              <Text style={s.logoutIcon}>⎋</Text>
            </TouchableOpacity>
          )}
          <View style={s.profileCenter}>
            <View style={s.avatarWrapper}>
              <Image
                source={{ uri: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=400&q=80' }}
                style={s.avatar}
              />
            </View>
            <Text style={s.profileName}>{captain?.name ?? 'Captain'}</Text>
            <Text style={s.profileRole}>{captain?.email ?? ''}</Text>
          </View>
        </View>

        {/* Captain details */}
        <View style={s.loyaltyCard}>
          <Text style={s.loyaltyLabel}>CAPTAIN DETAILS</Text>
          <View style={s.detailRow}>
            <Text style={s.detailKey}>Mobile</Text>
            <Text style={s.detailVal}>{captain?.mobile ?? '—'}</Text>
          </View>
          <View style={s.detailRow}>
            <Text style={s.detailKey}>Restaurant ID</Text>
            <Text style={s.detailVal}>{captain?.restaurantId ?? '—'}</Text>
          </View>
          <View style={s.detailRow}>
            <Text style={s.detailKey}>Captain ID</Text>
            <Text style={s.detailVal}>{captain?.captainId ?? captain?.id ?? '—'}</Text>
          </View>
        </View>

        {/* Account overview */}
        <View style={s.sectionHeader}>
          <Text style={s.sectionTitle}>Account Overview</Text>
        </View>

        <TouchableOpacity style={s.menuItem}>
          <Text style={s.menuItemTitle}>Personal Details</Text>
          <Text style={s.menuItemSubtitle}>Manage your identity and preferences</Text>
        </TouchableOpacity>

        <TouchableOpacity style={s.menuItem}>
          <Text style={s.menuItemTitle}>Saved Payment Methods</Text>
          <Text style={s.menuItemSubtitle}>Visa •••• 2424</Text>
        </TouchableOpacity>

        <TouchableOpacity style={s.menuItem}>
          <Text style={s.menuItemTitle}>Settings</Text>
          <Text style={s.menuItemSubtitle}>Notifications, Security, and Privacy</Text>
        </TouchableOpacity>

        {/* Theme toggle */}
        <View style={s.sectionHeader}>
          <Text style={s.sectionTitle}>Appearance</Text>
        </View>

        <TouchableOpacity style={s.themeToggleCard} onPress={toggleTheme} activeOpacity={0.8}>
          <View style={s.themeToggleLeft}>
            <View style={s.themeIconWrap}>
              <Text style={s.themeIcon}>{isDark ? '🌙' : '☀️'}</Text>
            </View>
            <View>
              <Text style={s.menuItemTitle}>{isDark ? 'Dark Mode' : 'Light Mode'}</Text>
              <Text style={s.menuItemSubtitle}>Tap to switch to {isDark ? 'light' : 'dark'} theme</Text>
            </View>
          </View>
          <View style={[s.togglePill, isDark && s.togglePillActive]}>
            <View style={[s.toggleThumb, isDark && s.toggleThumbActive]} />
          </View>
        </TouchableOpacity>

      </ScrollView>
    </SafeAreaView>
  );
}

const makeStyles = (c: Colors, bottomPad = 96) => StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: c.bg },
  scrollContent: { padding: 16, paddingBottom: bottomPad },
  profileCard: {
    backgroundColor: c.card,
    borderRadius: 20,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
    borderWidth: 1,
    borderColor: c.cardBorder,
  },
  profileCenter: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  logoutIconButton: {
    width: 42, height: 42, borderRadius: 21,
    backgroundColor: c.accentBg,
    borderWidth: 1.5, borderColor: c.accent,
    alignItems: 'center', justifyContent: 'center',
    marginRight: 12,
  },
  logoutIcon: { color: c.accent, fontSize: 20, fontWeight: '800' },
  avatarWrapper: {
    width: 88, height: 88, borderRadius: 44,
    borderWidth: 1.5, borderColor: c.cardBorderStrong,
    overflow: 'hidden', marginBottom: 10,
  },
  avatar: { width: '100%', height: '100%' },
  profileName: { color: c.text, fontSize: 20, fontWeight: '700', marginBottom: 4 },
  profileRole:  { color: c.textSub, fontSize: 12 },

  loyaltyCard: {
    backgroundColor: c.card,
    borderRadius: 20, padding: 16,
    marginBottom: 16, borderWidth: 1, borderColor: c.cardBorder,
  },
  loyaltyLabel: { color: c.accent, fontSize: 11, letterSpacing: 1.2, marginBottom: 10, fontWeight: '700' },
  detailRow: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingVertical: 5, borderBottomWidth: 1, borderBottomColor: c.divider,
  },
  detailKey: { color: c.textSub, fontSize: 12, fontWeight: '500' },
  detailVal: { color: c.text, fontSize: 12, fontWeight: '700', flexShrink: 1, textAlign: 'right', marginLeft: 10 },

  sectionHeader: { marginBottom: 8, marginTop: 4 },
  sectionTitle:  { color: c.text, fontSize: 15, fontWeight: '700' },

  menuItem: {
    backgroundColor: c.card, borderRadius: 16,
    padding: 14, marginBottom: 10,
    borderWidth: 1, borderColor: c.cardBorder,
  },
  menuItemTitle:    { color: c.text,    fontSize: 14, fontWeight: '700', marginBottom: 4 },
  menuItemSubtitle: { color: c.textSub, fontSize: 12 },

  themeToggleCard: {
    backgroundColor: c.card, borderRadius: 16,
    padding: 14, marginBottom: 10,
    borderWidth: 1, borderColor: c.cardBorder,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
  },
  themeToggleLeft: { flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 },
  themeIconWrap: {
    width: 38, height: 38, borderRadius: 10,
    backgroundColor: c.accentBg, alignItems: 'center', justifyContent: 'center',
  },
  themeIcon: { fontSize: 18 },
  togglePill: {
    width: 44, height: 24, borderRadius: 12,
    backgroundColor: c.btnSecondary,
    borderWidth: 1, borderColor: c.btnSecondaryBorder,
    justifyContent: 'center', paddingHorizontal: 2,
  },
  togglePillActive:  { backgroundColor: c.accent, borderColor: c.accent },
  toggleThumb:       { width: 20, height: 20, borderRadius: 10, backgroundColor: c.textMuted, alignSelf: 'flex-start' },
  toggleThumbActive: { backgroundColor: '#ffffff', alignSelf: 'flex-end' },
});
