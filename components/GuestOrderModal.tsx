import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Counter } from '@/components/Counter';
import { useTheme, type Colors } from '@/lib/theme';
import {
  fetchRestaurantMenu,
  placeGuestOrder,
  type ApiRestaurantMenuItem,
} from '@/lib/captainApi';

interface Props {
  visible: boolean;
  sessionId: string;
  restaurantId: string;
  tableNumber: string;
  onDismiss: () => void;
  onOrderPlaced: () => void;
}

type Step = 'guest_info' | 'menu' | 'submitting';
type Cart = Record<string, number>; // menuItemId → qty

// ─── Menu item row ─────────────────────────────────────────────────────────

interface ItemRowProps {
  item: ApiRestaurantMenuItem;
  qty: number;
  onAdd: (id: string) => void;
  onRemove: (id: string) => void;
}

const ItemRow = React.memo(function ItemRow({ item, qty, onAdd, onRemove }: ItemRowProps) {
  const { colors } = useTheme();
  const s = rowStyles(colors);
  const active = qty > 0;
  return (
    <View style={[s.card, active && s.cardActive]}>
      {active && <View style={s.accent} />}
      {item.imageUrl ? (
        <Image source={{ uri: item.imageUrl }} style={s.img} />
      ) : (
        <View style={[s.img, s.imgPlaceholder]}>
          <Text style={s.imgPlaceholderTxt}>🍽</Text>
        </View>
      )}
      <View style={s.body}>
        <View style={s.nameRow}>
          <View style={item.foodType === 'NON_VEG' ? s.foodDotNon : s.foodDotVeg} />
          <Text style={s.name} numberOfLines={1}>{item.name}</Text>
        </View>
        <Text style={s.cat}>{item.category}</Text>
        <Text style={s.price}>₹{item.price.toFixed(2)}</Text>
        {active && (
          <Text style={s.inOrder}>{qty}× · ₹{(item.price * qty).toFixed(2)}</Text>
        )}
      </View>
      <View style={s.qtyWrap}>
        <Counter
          value={qty}
          onChange={v => v > qty ? onAdd(item.id) : onRemove(item.id)}
          min={0}
          size="sm"
        />
      </View>
    </View>
  );
});

// ─── Main modal ────────────────────────────────────────────────────────────

export function GuestOrderModal({
  visible, sessionId, restaurantId, tableNumber, onDismiss, onOrderPlaced,
}: Props) {
  const { colors } = useTheme();
  const s = makeStyles(colors);

  const [step,        setStep]        = useState<Step>('guest_info');
  const [guestName,   setGuestName]   = useState('');
  const [guestMobile, setGuestMobile] = useState('');
  const [menu,        setMenu]        = useState<ApiRestaurantMenuItem[]>([]);
  const [menuLoading, setMenuLoading] = useState(false);
  const [menuError,   setMenuError]   = useState('');
  const [cart,        setCart]        = useState<Cart>({});
  const [activeCategory, setActiveCategory] = useState('All');
  const [submitError, setSubmitError] = useState('');

  const categories = useMemo(() => {
    const cats = Array.from(new Set(menu.map(m => m.category)));
    return ['All', ...cats];
  }, [menu]);

  const filteredMenu = useMemo(() => {
    if (activeCategory === 'All') return menu;
    return menu.filter(m => m.category === activeCategory);
  }, [menu, activeCategory]);

  const itemCount = useMemo(() => Object.values(cart).reduce((s, q) => s + q, 0), [cart]);
  const total     = useMemo(() =>
    menu.reduce((s, m) => s + (cart[m.id] ?? 0) * m.price, 0),
  [cart, menu]);

  const loadMenu = useCallback(async () => {
    setMenuLoading(true);
    setMenuError('');
    try {
      const items = await fetchRestaurantMenu(restaurantId);
      setMenu(items.filter(i => i.available !== false));
    } catch (e: any) {
      setMenuError(e?.message ?? 'Failed to load menu');
    } finally {
      setMenuLoading(false);
    }
  }, [restaurantId]);

  useEffect(() => {
    if (visible && step === 'menu' && menu.length === 0 && !menuLoading) {
      loadMenu();
    }
  }, [visible, step]);

  const handleDismiss = () => {
    setStep('guest_info');
    setGuestName('');
    setGuestMobile('');
    setCart({});
    setActiveCategory('All');
    setSubmitError('');
    onDismiss();
  };

  const goToMenu = () => {
    setStep('menu');
    if (menu.length === 0) loadMenu();
  };

  const add    = useCallback((id: string) => setCart(p => ({ ...p, [id]: (p[id] ?? 0) + 1 })), []);
  const remove = useCallback((id: string) => setCart(p => {
    const next = (p[id] ?? 0) - 1;
    if (next <= 0) { const { [id]: _, ...rest } = p; return rest; }
    return { ...p, [id]: next };
  }), []);

  const handleSubmit = async () => {
    if (itemCount === 0) return;
    setStep('submitting');
    setSubmitError('');
    try {
      await placeGuestOrder({
        sessionId,
        restaurantId,
        guestName:   guestName.trim() || undefined,
        guestMobile: guestMobile.trim() || undefined,
        items: Object.entries(cart)
          .filter(([, qty]) => qty > 0)
          .map(([menuItemId, quantity]) => ({ menuItemId, quantity })),
      });
      handleDismiss();
      onOrderPlaced();
    } catch (e: any) {
      setSubmitError(e?.message ?? 'Failed to place order');
      setStep('menu');
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={handleDismiss}
    >
      <KeyboardAvoidingView
        style={[s.root, { backgroundColor: colors.bg }]}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        {/* Header */}
        <View style={s.header}>
          <TouchableOpacity style={s.backBtn} onPress={step === 'menu' ? () => setStep('guest_info') : handleDismiss} activeOpacity={0.6}>
            <Text style={s.backBtnTxt}>{step === 'menu' ? '← Back' : '✕ Cancel'}</Text>
          </TouchableOpacity>
          <View style={s.headerCenter}>
            <View style={s.tableChip}>
              <Text style={s.tableChipTxt}>{tableNumber}</Text>
            </View>
            <Text style={s.headerTitle}>Guest Order</Text>
          </View>
          <View style={s.stepIndicator}>
            <Text style={[s.stepDot, step !== 'guest_info' && s.stepDotDone]}>1</Text>
            <View style={s.stepLine} />
            <Text style={[s.stepDot, step === 'menu' || step === 'submitting' ? s.stepDotActive : s.stepDotInactive]}>2</Text>
          </View>
        </View>

        {/* ── Step 1: Guest Info ── */}
        {step === 'guest_info' && (
          <ScrollView
            style={s.scroll}
            contentContainerStyle={s.scrollContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <Text style={s.stepTitle}>Guest Info</Text>
            <Text style={s.stepSub}>All fields are optional — you can skip directly to the menu.</Text>

            <View style={s.fieldGroup}>
              <Text style={s.fieldLabel}>Guest Name</Text>
              <TextInput
                style={s.input}
                placeholder="e.g. Table 5 Guest"
                placeholderTextColor={colors.textMuted}
                value={guestName}
                onChangeText={setGuestName}
                autoCapitalize="words"
                returnKeyType="next"
              />
            </View>

            <View style={s.fieldGroup}>
              <Text style={s.fieldLabel}>Mobile Number</Text>
              <TextInput
                style={s.input}
                placeholder="e.g. 9999999999"
                placeholderTextColor={colors.textMuted}
                value={guestMobile}
                onChangeText={setGuestMobile}
                keyboardType="phone-pad"
                returnKeyType="done"
              />
            </View>

            <TouchableOpacity style={s.primaryBtn} onPress={goToMenu} activeOpacity={0.85}>
              <Text style={s.primaryBtnTxt}>Continue to Menu →</Text>
            </TouchableOpacity>

            <TouchableOpacity style={s.ghostBtn} onPress={goToMenu} activeOpacity={0.7}>
              <Text style={s.ghostBtnTxt}>Skip — go straight to menu</Text>
            </TouchableOpacity>
          </ScrollView>
        )}

        {/* ── Step 2: Menu Picker ── */}
        {(step === 'menu' || step === 'submitting') && (
          <>
            {/* Category chips */}
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={s.catScroll}
              contentContainerStyle={s.catContent}
            >
              {categories.map(cat => (
                <TouchableOpacity
                  key={cat}
                  style={[s.catChip, activeCategory === cat && s.catChipActive]}
                  onPress={() => setActiveCategory(cat)}
                  activeOpacity={0.72}
                >
                  <Text style={[s.catChipTxt, activeCategory === cat && s.catChipTxtActive]}>{cat}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            {submitError ? (
              <View style={s.errorBanner}>
                <Text style={s.errorBannerTxt}>{submitError}</Text>
              </View>
            ) : null}

            {/* Item list */}
            {menuLoading ? (
              <View style={s.centered}>
                <ActivityIndicator size="large" color={colors.accent} />
                <Text style={s.loadingTxt}>Loading menu…</Text>
              </View>
            ) : menuError ? (
              <View style={s.centered}>
                <Text style={s.errorTxt}>{menuError}</Text>
                <TouchableOpacity style={s.retryBtn} onPress={loadMenu} activeOpacity={0.8}>
                  <Text style={s.retryBtnTxt}>Retry</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <FlatList<ApiRestaurantMenuItem>
                data={filteredMenu}
                keyExtractor={item => item.id}
                style={s.list}
                contentContainerStyle={s.listContent}
                showsVerticalScrollIndicator={false}
                ListEmptyComponent={
                  <View style={s.centered}>
                    <Text style={s.emptyTxt}>No items in this category</Text>
                  </View>
                }
                renderItem={({ item }) => (
                  <ItemRow
                    item={item}
                    qty={cart[item.id] ?? 0}
                    onAdd={add}
                    onRemove={remove}
                  />
                )}
              />
            )}

            {/* Submit bar */}
            {itemCount > 0 && (
              <View style={s.submitBar}>
                <TouchableOpacity
                  style={[s.submitBtn, step === 'submitting' && s.submitBtnLoading]}
                  onPress={handleSubmit}
                  disabled={step === 'submitting'}
                  activeOpacity={0.85}
                >
                  {step === 'submitting' ? (
                    <ActivityIndicator color="#fff" />
                  ) : (
                    <>
                      <Text style={s.submitBtnTxt}>Place Order · {itemCount} item{itemCount !== 1 ? 's' : ''}</Text>
                      <Text style={s.submitBtnSub}>₹{total.toFixed(2)} total</Text>
                    </>
                  )}
                </TouchableOpacity>
              </View>
            )}
          </>
        )}
      </KeyboardAvoidingView>
    </Modal>
  );
}

// ─── Styles ────────────────────────────────────────────────────────────────

const makeStyles = (c: Colors) => StyleSheet.create({
  root:  { flex: 1 },
  header: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 14, paddingTop: 14, paddingBottom: 10,
    borderBottomWidth: 1, borderBottomColor: c.divider, gap: 8,
  },
  backBtn:    { backgroundColor: c.btnSecondary, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 7 },
  backBtnTxt: { color: c.textSub, fontSize: 12, fontWeight: '700' },
  headerCenter: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8 },
  tableChip:    { backgroundColor: c.accent, borderRadius: 7, paddingHorizontal: 8, paddingVertical: 4 },
  tableChipTxt: { color: '#fff', fontSize: 12, fontWeight: '800', letterSpacing: 0.3 },
  headerTitle:  { color: c.text, fontSize: 14, fontWeight: '700' },
  stepIndicator:{ flexDirection: 'row', alignItems: 'center', gap: 4 },
  stepDot: {
    width: 22, height: 22, borderRadius: 11,
    textAlign: 'center', lineHeight: 22,
    fontSize: 11, fontWeight: '800',
    backgroundColor: c.accent, color: '#fff',
  },
  stepDotDone:     { backgroundColor: c.success },
  stepDotActive:   { backgroundColor: c.accent },
  stepDotInactive: { backgroundColor: c.card, color: c.textSub, borderWidth: 1, borderColor: c.cardBorder },
  stepLine:  { width: 14, height: 1, backgroundColor: c.divider },

  scroll:        { flex: 1 },
  scrollContent: { padding: 16, gap: 16, paddingBottom: 30 },

  stepTitle: { color: c.text,    fontSize: 18, fontWeight: '800' },
  stepSub:   { color: c.textSub, fontSize: 12, fontWeight: '500', lineHeight: 17 },

  fieldGroup: { gap: 6 },
  fieldLabel: { color: c.text, fontSize: 13, fontWeight: '700' },
  input: {
    backgroundColor: c.inputBg, borderRadius: 10,
    borderWidth: 1, borderColor: c.inputBorder,
    paddingHorizontal: 14, paddingVertical: 11,
    color: c.text, fontSize: 14, fontWeight: '500',
  },

  primaryBtn: {
    backgroundColor: c.accent, borderRadius: 12,
    paddingVertical: 13, alignItems: 'center',
  },
  primaryBtnTxt: { color: '#fff', fontSize: 14, fontWeight: '800', letterSpacing: 0.3 },
  ghostBtn: {
    borderRadius: 12, paddingVertical: 11,
    alignItems: 'center', borderWidth: 1, borderColor: c.cardBorder,
  },
  ghostBtnTxt: { color: c.textSub, fontSize: 13, fontWeight: '600' },

  catScroll:   { flexGrow: 0, height: 42 },
  catContent:  { paddingHorizontal: 14, gap: 6, alignItems: 'center' },
  catChip: {
    height: 30, paddingHorizontal: 13, borderRadius: 14,
    justifyContent: 'center', alignItems: 'center',
    backgroundColor: c.card, borderWidth: 1, borderColor: c.cardBorder,
  },
  catChipActive:    { backgroundColor: c.accent, borderColor: c.accent },
  catChipTxt:       { color: c.textSub, fontSize: 12, fontWeight: '600' },
  catChipTxtActive: { color: '#fff' },

  list:        { flex: 1 },
  listContent: { paddingHorizontal: 14, paddingTop: 8, paddingBottom: 10, gap: 6 },

  centered:   { flex: 1, alignItems: 'center', justifyContent: 'center', paddingTop: 60, gap: 12 },
  loadingTxt: { color: c.textSub, fontSize: 13, fontWeight: '500' },
  emptyTxt:   { color: c.textSub, fontSize: 13 },
  errorTxt:   { color: c.danger,  fontSize: 13, fontWeight: '600', textAlign: 'center', paddingHorizontal: 24 },
  retryBtn:   { backgroundColor: c.accent, borderRadius: 10, paddingHorizontal: 20, paddingVertical: 9 },
  retryBtnTxt:{ color: '#fff', fontSize: 13, fontWeight: '700' },

  errorBanner: {
    marginHorizontal: 14, marginTop: 8,
    backgroundColor: c.dangerBg,
    borderRadius: 10, padding: 10,
    borderWidth: 1, borderColor: 'rgba(239,68,68,0.35)',
  },
  errorBannerTxt: { color: c.danger, fontSize: 12, fontWeight: '600' },

  submitBar: {
    paddingHorizontal: 14, paddingVertical: 10,
    borderTopWidth: 1, borderTopColor: c.divider,
    backgroundColor: c.bg,
  },
  submitBtn: {
    backgroundColor: c.accent, borderRadius: 12,
    paddingVertical: 13, alignItems: 'center', gap: 3,
  },
  submitBtnLoading: { opacity: 0.7 },
  submitBtnTxt:     { color: '#fff', fontSize: 14, fontWeight: '800', letterSpacing: 0.2 },
  submitBtnSub:     { color: 'rgba(255,255,255,0.75)', fontSize: 11, fontWeight: '600' },
});

const rowStyles = (c: Colors) => StyleSheet.create({
  card: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: c.card, borderRadius: 12,
    borderWidth: 1, borderColor: c.cardBorder,
    overflow: 'hidden', minHeight: 74,
  },
  cardActive: { borderColor: c.accentBorder, backgroundColor: c.accentBg },
  accent:     { width: 3, alignSelf: 'stretch', backgroundColor: c.accent },
  img:        { width: 52, height: 52, borderRadius: 8, margin: 10, backgroundColor: c.cardBorder },
  imgPlaceholder:    { alignItems: 'center', justifyContent: 'center' },
  imgPlaceholderTxt: { fontSize: 20 },
  body:        { flex: 1, paddingVertical: 10, paddingRight: 6, gap: 2 },
  nameRow:     { flexDirection: 'row', alignItems: 'center', gap: 5 },
  foodDotVeg:  { width: 8, height: 8, borderRadius: 4, backgroundColor: '#22C55E', borderWidth: 1, borderColor: '#16A34A' },
  foodDotNon:  { width: 8, height: 8, borderRadius: 4, backgroundColor: '#EF4444', borderWidth: 1, borderColor: '#DC2626' },
  name:     { color: c.text,    fontSize: 13, fontWeight: '700', flex: 1 },
  cat:      { color: c.textSub, fontSize: 10, fontWeight: '500' },
  price:    { color: c.textSub, fontSize: 12, fontWeight: '600', marginTop: 1 },
  inOrder:  { color: c.accent,  fontSize: 10, fontWeight: '600', marginTop: 1 },
  qtyWrap:  { marginRight: 10 },
});
