import { IconSymbol } from '@/components/ui/icon-symbol';
import { MENU_ITEMS, type MenuCategory, type MenuItem } from '@/data/mockData';
import { orderStore } from '@/lib/orderStore';
import { useTheme, type Colors } from '@/lib/theme';
import {
  buildInitialCart,
  buildOrderFromCart,
  cartItemCount,
  cartSubtotal,
  type Cart,
} from '@/utils/cartUtils';
import { useRouter } from 'expo-router';
import React, { useCallback, useMemo, useState } from 'react';
import {
  FlatList,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

type Phase = 'menu' | 'review';
type CategoryFilter = 'All' | MenuCategory;

const CATEGORIES: CategoryFilter[] = [
  'All', 'Starters', 'Mains', 'Grills', 'Desserts', 'Drinks',
];

interface MenuItemRowProps {
  item: MenuItem;
  qty: number;
  onAdd: (id: string) => void;
  onRemove: (id: string) => void;
  onViewDetails: (id: string) => void;
}

const MenuItemRow = React.memo(function MenuItemRow({ item, qty, onAdd, onRemove, onViewDetails }: MenuItemRowProps) {
  const { colors } = useTheme();
  const s = makeStyles(colors);
  const inOrder = qty > 0;
  return (
    <View style={[s.itemCard, inOrder && s.itemCardActive]}>
      {inOrder && <View style={s.itemAccent} />}
      <TouchableOpacity onPress={() => onViewDetails(item.id)} activeOpacity={0.8}>
        <Image source={{ uri: item.image }} style={s.itemImg} />
      </TouchableOpacity>
      <View style={s.itemBody}>
        <TouchableOpacity onPress={() => onViewDetails(item.id)} activeOpacity={0.7}>
          <Text style={s.itemName} numberOfLines={1}>{item.name}</Text>
        </TouchableOpacity>
        <Text style={s.itemCategory}>{item.category}</Text>
        <Text style={s.itemPrice}>${item.price.toFixed(2)}</Text>
        {inOrder && (
          <Text style={s.itemInOrder}>
            In order · {qty}× · ${(item.price * qty).toFixed(2)}
          </Text>
        )}
      </View>
      <View style={s.qtyRow}>
        <TouchableOpacity
          style={[s.qtyBtn, s.qtyBtnMinus, !inOrder && s.qtyBtnOff]}
          onPress={() => onRemove(item.id)}
          disabled={!inOrder}
          activeOpacity={0.7}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <Text style={[s.qtyBtnTxt, !inOrder && s.qtyBtnTxtOff]}>−</Text>
        </TouchableOpacity>
        <Text style={[s.qtyVal, inOrder && s.qtyValActive]}>{qty}</Text>
        <TouchableOpacity
          style={[s.qtyBtn, s.qtyBtnPlus]}
          onPress={() => onAdd(item.id)}
          activeOpacity={0.7}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <Text style={s.qtyBtnPlusTxt}>+</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
});

export default function MenuScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const s = makeStyles(colors);

  const input         = orderStore.input;
  const table         = input?.table ?? { id: '', number: '—', guestCount: 1 };
  const existingOrder = input?.order ?? null;
  const guestName     = table.guestName ?? existingOrder?.guestName ?? 'Walk-in Guest';

  const [cart,           setCart]           = useState<Cart>(() => buildInitialCart(existingOrder));
  const [search,         setSearch]         = useState('');
  const [activeCategory, setActiveCategory] = useState<CategoryFilter>('All');
  const [phase,          setPhase]          = useState<Phase>('menu');

  const viewDetails = useCallback((id: string) => {
    router.push(`/menu-details?itemId=${id}`);
  }, [router]);

  const add = useCallback((id: string) => {
    setCart(prev => ({ ...prev, [id]: (prev[id] ?? 0) + 1 }));
  }, []);

  const remove = useCallback((id: string) => {
    setCart(prev => {
      const next = (prev[id] ?? 0) - 1;
      if (next <= 0) {
        const { [id]: _, ...rest } = prev;
        return rest;
      }
      return { ...prev, [id]: next };
    });
  }, []);

  const filteredItems: MenuItem[] = MENU_ITEMS.filter(item => {
    if (search.length > 0) return item.name.toLowerCase().includes(search.toLowerCase());
    return activeCategory === 'All' || item.category === activeCategory;
  });

  const cartItems = useMemo(() => 
    MENU_ITEMS.filter(m => (cart[m.id] ?? 0) > 0), 
    [cart]
  );

  const totals = useMemo(() => {
    const sub = cartSubtotal(cart);
    const count = cartItemCount(cart);
    const t = sub * 0.1;
    return {
      subtotal: sub,
      itemCount: count,
      tax: t,
      grandTotal: sub + t,
    };
  }, [cart]);

  const categoriesWithItems = useMemo(() => 
    new Set(cartItems.map(m => m.category)),
    [cartItems]
  );

  const handleConfirm = () => {
    const updated = buildOrderFromCart(cart, table, existingOrder);
    orderStore.setPendingUpdate(updated);
    router.back();
  };

  // ── REVIEW PHASE ──────────────────────────────────────────────────────────
  if (phase === 'review') {
    return (
      <SafeAreaView style={s.safe}>
        <View style={s.reviewHeader}>
          <TouchableOpacity style={s.backBtn} onPress={() => setPhase('menu')} activeOpacity={0.45} hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}>
            <IconSymbol name="chevron.left" size={18} color={colors.text} />
            <Text style={s.backLabel}>Edit</Text>
          </TouchableOpacity>
          <Text style={s.reviewTitle}>Review Order</Text>
          <View style={s.headerSpacer} />
        </View>

        <ScrollView
          style={s.reviewScroll}
          contentContainerStyle={s.reviewContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={s.tableCard}>
            <View style={s.tableChip}>
              <Text style={s.tableChipTxt}>{table.number}</Text>
            </View>
            <View style={s.tableInfo}>
              <Text style={s.tableGuestName}>{guestName}</Text>
              <Text style={s.tableMeta}>{table.guestCount} guest{(table.guestCount ?? 1) > 1 ? 's' : ''}</Text>
            </View>
            <View style={s.orderIdChip}>
              <Text style={s.orderIdTxt}>{existingOrder ? existingOrder.id : 'New Order'}</Text>
            </View>
          </View>

          <View style={s.sectionRow}>
            <Text style={s.sectionTitle}>Items Ordered</Text>
            <Text style={s.sectionCount}>{totals.itemCount} item{totals.itemCount !== 1 ? 's' : ''}</Text>
          </View>

          {cartItems.map(item => {
            const qty = cart[item.id] ?? 0;
            return (
              <View key={item.id} style={s.reviewItem}>
                <Image source={{ uri: item.image }} style={s.reviewItemImg} />
                <View style={s.reviewItemInfo}>
                  <Text style={s.reviewItemName}>{item.name}</Text>
                  <Text style={s.reviewItemMeta}>{qty} × ${item.price.toFixed(2)}</Text>
                </View>
                <Text style={s.reviewItemSubtotal}>${(item.price * qty).toFixed(2)}</Text>
              </View>
            );
          })}

          <View style={s.priceCard}>
            <View style={s.priceRow}>
              <Text style={s.priceLabel}>Subtotal</Text>
              <Text style={s.priceValue}>${totals.subtotal.toFixed(2)}</Text>
            </View>
            <View style={s.priceRow}>
              <Text style={s.priceLabel}>Tax (10%)</Text>
              <Text style={s.priceValue}>${totals.tax.toFixed(2)}</Text>
            </View>
            <View style={s.priceDivider} />
            <View style={s.priceRow}>
              <Text style={s.priceTotalLabel}>Total</Text>
              <Text style={s.priceTotalValue}>${totals.grandTotal.toFixed(2)}</Text>
            </View>
          </View>

          <Text style={s.reviewNote}>By confirming, this order will be sent to the kitchen.</Text>
        </ScrollView>

        <View style={s.confirmBar}>
          <TouchableOpacity style={s.confirmBtn} onPress={handleConfirm} activeOpacity={0.85}>
            <Text style={s.confirmBtnTxt}>✓  Confirm & Accept Order</Text>
            <Text style={s.confirmBtnSub}>${totals.grandTotal.toFixed(2)} · {totals.itemCount} items</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  // ── MENU PHASE ────────────────────────────────────────────────────────────
  return (
    <SafeAreaView style={s.safe}>
      {/* Header */}
      <View style={s.menuHeader}>
        <TouchableOpacity style={s.backBtn} onPress={() => router.back()} activeOpacity={0.45} hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}>
          <IconSymbol name="chevron.left" size={22} color={colors.text} />
        </TouchableOpacity>

        <View style={s.menuHeaderCenter}>
          <View style={s.tableChipSm}>
            <Text style={s.tableChipSmTxt}>{table.number}</Text>
          </View>
          <View style={s.menuHeaderTextBlock}>
            <Text style={s.menuHeaderName} numberOfLines={1}>{guestName}</Text>
            <Text style={s.menuHeaderMeta}>
              {table.guestCount ?? 1} guest{(table.guestCount ?? 1) > 1 ? 's' : ''}
            </Text>
          </View>
        </View>

        {totals.itemCount > 0 && (
          <TouchableOpacity style={s.cartBadge} onPress={() => setPhase('review')} activeOpacity={0.8}>
            <Text style={s.cartBadgeTxt}>{totals.itemCount}</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Search */}
      <View style={s.searchWrap}>
        <Text style={s.searchIcon}>🔍</Text>
        <TextInput
          style={s.searchInput}
          placeholder="Search dishes..."
          placeholderTextColor={colors.textMuted}
          value={search}
          onChangeText={setSearch}
          returnKeyType="search"
          autoCorrect={false}
        />
        {search.length > 0 && (
          <TouchableOpacity onPress={() => setSearch('')} activeOpacity={0.7}>
            <Text style={s.searchClear}>✕</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Category chips */}
      {search.length === 0 && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={s.catScroll}
          contentContainerStyle={s.catContent}
        >
          {CATEGORIES.map(cat => {
            const isActive = cat === activeCategory;
            const hasDot   = cat !== 'All' && categoriesWithItems.has(cat as MenuCategory);
            return (
              <TouchableOpacity
                key={cat}
                style={[s.catChip, isActive && s.catChipActive]}
                onPress={() => setActiveCategory(cat)}
                activeOpacity={0.72}
              >
                <Text style={[s.catChipTxt, isActive && s.catChipTxtActive]}>{cat}</Text>
                {hasDot && <View style={s.catDot} />}
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      )}

      {/* Results label */}
      <View style={s.resultsRow}>
        <Text style={s.resultsLabel}>
          {search.length > 0
            ? `Results for "${search}"`
            : activeCategory === 'All' ? 'All Items' : activeCategory}
        </Text>
        <Text style={s.resultsCount}>{filteredItems.length} items</Text>
      </View>

      {/* List */}
      <FlatList<MenuItem>
        data={filteredItems}
        keyExtractor={item => item.id}
        style={s.list}
        contentContainerStyle={s.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={s.empty}>
            <Text style={s.emptyTxt}>No items found</Text>
          </View>
        }
        renderItem={({ item }) => (
          <MenuItemRow
            item={item}
            qty={cart[item.id] ?? 0}
            onAdd={add}
            onRemove={remove}
            onViewDetails={viewDetails}
          />
        )}
      />

      {/* Bottom CTA — part of normal layout flow, not absolute */}
      {totals.itemCount > 0 && (
        <View style={s.ctaWrap}>
          <TouchableOpacity style={s.cta} onPress={() => setPhase('review')} activeOpacity={0.88}>
            <View>
              <Text style={s.ctaCount}>{totals.itemCount} item{totals.itemCount !== 1 ? 's' : ''} selected</Text>
              <Text style={s.ctaTotal}>${totals.subtotal.toFixed(2)}</Text>
            </View>
            <View style={s.ctaBtn}>
              <Text style={s.ctaBtnTxt}>Review Order  →</Text>
            </View>
          </TouchableOpacity>
        </View>
      )}
    </SafeAreaView>
  );
}

const makeStyles = (c: Colors) => StyleSheet.create({
  safe: { flex: 1, backgroundColor: c.bg },

  menuHeader: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 14, paddingTop: 12, paddingBottom: 10,
    gap: 10, borderBottomWidth: 1, borderBottomColor: c.divider, marginBottom: 2,
  },
  backBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: c.btnSecondary, borderRadius: 19,
    paddingHorizontal: 12, height: 36,
    justifyContent: 'center',
  },
  backLabel: { color: c.textSub, fontSize: 12, fontWeight: '600' },
  menuHeaderCenter:   { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8 },
  menuHeaderTextBlock:{ flex: 1 },
  tableChipSm:    { backgroundColor: c.accent, borderRadius: 7, paddingHorizontal: 8, paddingVertical: 4 },
  tableChipSmTxt: { color: '#fff', fontSize: 12, fontWeight: '800', letterSpacing: 0.3 },
  menuHeaderName: { color: c.text, fontSize: 13, fontWeight: '700' },
  menuHeaderMeta: { color: c.textSub, fontSize: 10, fontWeight: '500', marginTop: 1 },
  cartBadge: {
    backgroundColor: c.accent, borderRadius: 14,
    minWidth: 28, height: 28, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 6,
  },
  cartBadgeTxt: { color: '#fff', fontSize: 12, fontWeight: '800' },

  searchWrap: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: c.inputBg, borderRadius: 10,
    marginHorizontal: 14, marginBottom: 10,
    paddingHorizontal: 12, paddingVertical: 9,
    gap: 8, borderWidth: 1, borderColor: c.inputBorder,
  },
  searchIcon:  { fontSize: 13 },
  searchInput: { flex: 1, color: c.text, fontSize: 13, fontWeight: '500', padding: 0 },
  searchClear: { color: c.textSub, fontSize: 14, fontWeight: '700', paddingLeft: 4 },

  catScroll:   { flexGrow: 0, height: 38, marginBottom: 6 },
  catContent:  { paddingHorizontal: 14, gap: 6, alignItems: 'center', paddingRight: 20 },
  catChip: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    height: 30, paddingHorizontal: 12, borderRadius: 14,
    backgroundColor: c.card, borderWidth: 1, borderColor: c.cardBorder,
  },
  catChipActive:    { backgroundColor: c.accent, borderColor: c.accent },
  catChipTxt:       { color: c.textSub, fontSize: 12, fontWeight: '600' },
  catChipTxtActive: { color: '#ffffff' },
  catDot: { width: 5, height: 5, borderRadius: 2.5, backgroundColor: c.success },

  resultsRow: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 14, marginBottom: 8,
  },
  resultsLabel: { color: c.text, fontSize: 13, fontWeight: '700' },
  resultsCount: { color: c.textSub, fontSize: 11, fontWeight: '500' },

  list:        { flex: 1 },
  listContent: { paddingHorizontal: 14, paddingBottom: 10, gap: 6 },
  empty:    { paddingTop: 50, alignItems: 'center' },
  emptyTxt: { color: c.textSub, fontSize: 13 },

  itemCard: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: c.card, borderRadius: 12,
    borderWidth: 1, borderColor: c.cardBorder,
    overflow: 'hidden', minHeight: 74,
  },
  itemCardActive: { borderColor: c.accentBorder, backgroundColor: c.accentBg },
  itemAccent:   { width: 3, alignSelf: 'stretch', backgroundColor: c.accent },
  itemImg:      { width: 52, height: 52, borderRadius: 8, margin: 10, backgroundColor: c.cardBorder },
  itemBody:     { flex: 1, paddingVertical: 10, paddingRight: 6, gap: 2 },
  itemName:     { color: c.text,    fontSize: 13, fontWeight: '700' },
  itemCategory: { color: c.textSub, fontSize: 10, fontWeight: '500' },
  itemPrice:    { color: c.textSub, fontSize: 12, fontWeight: '600', marginTop: 1 },
  itemInOrder:  { color: c.accent,  fontSize: 10, fontWeight: '600', marginTop: 1 },

  qtyRow: {
    flexDirection: 'row', alignItems: 'center',
    marginRight: 10, backgroundColor: c.card,
    borderRadius: 8, borderWidth: 1, borderColor: c.cardBorder, overflow: 'hidden',
  },
  qtyBtn:        { width: 32, height: 32, alignItems: 'center', justifyContent: 'center' },
  qtyBtnMinus:   { backgroundColor: c.dangerBg },
  qtyBtnPlus:    { backgroundColor: c.accentBg },
  qtyBtnOff:     { backgroundColor: 'transparent' },
  qtyBtnTxt:     { color: c.danger, fontSize: 17, fontWeight: '700', lineHeight: 20 },
  qtyBtnTxtOff:  { color: c.textMuted },
  qtyBtnPlusTxt: { color: c.accent, fontSize: 17, fontWeight: '700', lineHeight: 20 },
  qtyVal:        { width: 26, textAlign: 'center', color: c.textSub, fontSize: 13, fontWeight: '700' },
  qtyValActive:  { color: c.text },

  ctaWrap: {
    paddingHorizontal: 14, paddingVertical: 10,
    borderTopWidth: 1, borderTopColor: c.divider, backgroundColor: c.bg,
  },
  cta: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    backgroundColor: c.card, borderRadius: 12,
    paddingLeft: 14, paddingRight: 4, paddingVertical: 8,
    borderWidth: 1, borderColor: c.accentBorder,
  },
  ctaCount: { color: c.textSub, fontSize: 10, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.4 },
  ctaTotal: { color: c.text, fontSize: 18, fontWeight: '800' },
  ctaBtn:   { backgroundColor: c.accent, borderRadius: 10, paddingHorizontal: 14, paddingVertical: 10 },
  ctaBtnTxt:{ color: '#fff', fontSize: 12, fontWeight: '800', letterSpacing: 0.2 },

  reviewHeader: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 14, paddingTop: 12, paddingBottom: 10,
    borderBottomWidth: 1, borderBottomColor: c.divider,
  },
  reviewTitle: {
    flex: 1, textAlign: 'center', color: c.text,
    fontSize: 16, fontWeight: '700', letterSpacing: 0.1,
  },
  headerSpacer: { width: 56 },

  reviewScroll:  { flex: 1 },
  reviewContent: { padding: 14, paddingBottom: 20, gap: 12 },

  tableCard: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: c.card, borderRadius: 12,
    padding: 12, borderWidth: 1, borderColor: c.cardBorder, gap: 10,
  },
  tableChip:    { backgroundColor: c.accent, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 5 },
  tableChipTxt: { color: '#fff', fontSize: 14, fontWeight: '800', letterSpacing: 0.3 },
  tableInfo:    { flex: 1, gap: 2 },
  tableGuestName:{ color: c.text,    fontSize: 13, fontWeight: '700' },
  tableMeta:    { color: c.textSub, fontSize: 11, fontWeight: '500' },
  orderIdChip:  {
    backgroundColor: c.btnSecondary, borderRadius: 7,
    paddingHorizontal: 7, paddingVertical: 3,
    borderWidth: 1, borderColor: c.btnSecondaryBorder,
  },
  orderIdTxt:   { color: c.textSub, fontSize: 10, fontWeight: '600' },

  sectionRow:   { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  sectionTitle: { color: c.text,    fontSize: 14, fontWeight: '700' },
  sectionCount: { color: c.textSub, fontSize: 11, fontWeight: '600' },

  reviewItem: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: c.card, borderRadius: 10,
    padding: 10, borderWidth: 1, borderColor: c.cardBorder, gap: 10,
  },
  reviewItemImg:     { width: 42, height: 42, borderRadius: 7, backgroundColor: c.cardBorder },
  reviewItemInfo:    { flex: 1, gap: 2 },
  reviewItemName:    { color: c.text,    fontSize: 12, fontWeight: '600' },
  reviewItemMeta:    { color: c.textSub, fontSize: 11, fontWeight: '500' },
  reviewItemSubtotal:{ color: c.text,    fontSize: 13, fontWeight: '800' },

  priceCard: {
    backgroundColor: c.card, borderRadius: 12,
    padding: 14, borderWidth: 1, borderColor: c.cardBorder, gap: 8,
  },
  priceRow:        { flexDirection: 'row', justifyContent: 'space-between' },
  priceLabel:      { color: c.textSub, fontSize: 12, fontWeight: '500' },
  priceValue:      { color: c.text,    fontSize: 12, fontWeight: '600' },
  priceDivider:    { height: 1, backgroundColor: c.divider },
  priceTotalLabel: { color: c.text,   fontSize: 14, fontWeight: '800' },
  priceTotalValue: { color: c.accent, fontSize: 17, fontWeight: '800' },

  reviewNote: { color: c.textSub, fontSize: 11, fontWeight: '500', textAlign: 'center', lineHeight: 16 },

  confirmBar: {
    padding: 14, borderTopWidth: 1, borderTopColor: c.divider, backgroundColor: c.bg,
  },
  confirmBtn: {
    backgroundColor: c.accent, borderRadius: 12,
    paddingVertical: 13, alignItems: 'center', gap: 3,
  },
  confirmBtnTxt: { color: '#fff', fontSize: 14, fontWeight: '800', letterSpacing: 0.2 },
  confirmBtnSub: { color: 'rgba(255,255,255,0.7)', fontSize: 11, fontWeight: '600' },
});
