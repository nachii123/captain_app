import {
  MENU_ITEMS,
  type ItemStatus,
  type MenuCategory,
  type MenuItem,
  type Order,
  type OrderItem,
} from '@/data/mockData';
import { useTheme, type Colors } from '@/lib/theme';
import React, { useEffect, useState } from 'react';
import {
  Alert,
  FlatList,
  Image,
  Modal,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

// ─── Types ─────────────────────────────────────────────────────────────────

type CategoryFilter = 'Current' | 'All' | MenuCategory;

type Cart = Record<string, number>; // menuItemId → quantity

interface TableRef {
  id: string;
  number: string;
  guestCount?: number;
}

interface OrderItemsModalProps {
  visible: boolean;
  table: TableRef;
  order: Order | null;
  onClose: () => void;
  onSave: (order: Order) => void;
}

const CATEGORY_FILTERS: CategoryFilter[] = [
  'Current', 'All', 'Starters', 'Mains', 'Grills', 'Desserts', 'Drinks',
];

// ─── Helpers ───────────────────────────────────────────────────────────────

function buildInitialCart(order: Order | null): Cart {
  if (!order) return {};
  const cart: Cart = {};
  order.items.forEach(item => {
    const menuItem = MENU_ITEMS.find(
      m => m.name.toLowerCase() === item.name.toLowerCase()
    );
    if (menuItem) cart[menuItem.id] = item.quantity;
  });
  return cart;
}

function buildOrder(cart: Cart, table: TableRef, existing: Order | null): Order {
  const newItems: OrderItem[] = Object.entries(cart)
    .filter(([, qty]) => qty > 0)
    .map(([menuId, qty]) => {
      const menuItem = MENU_ITEMS.find(m => m.id === menuId)!;
      const prev = existing?.items.find(
        i => i.name.toLowerCase() === menuItem.name.toLowerCase()
      );
      return {
        id:       prev?.id ?? `ITEM-${menuId}`,
        name:     menuItem.name,
        price:    menuItem.price,
        quantity: qty,
        status:   (prev?.status ?? 'pending') as ItemStatus,
        image:    menuItem.image,
      };
    });

  const total = newItems.reduce((s, i) => s + i.price * i.quantity, 0);

  if (existing) return { ...existing, items: newItems, total };

  return {
    id:          `ORD-${Date.now()}`,
    tableId:     table.id,
    tableNumber: table.number,
    status:      'incoming',
    items:       newItems,
    total,
    guestCount:  table.guestCount ?? 1,
    timeAgo:     'just now',
  };
}

// ─── Component ─────────────────────────────────────────────────────────────

export function OrderItemsModal({
  visible,
  table,
  order,
  onClose,
  onSave,
}: OrderItemsModalProps) {
  const { colors } = useTheme();
  const styles = makeStyles(colors);
  const [cart, setCart] = useState<Cart>(() => buildInitialCart(order));
  const [activeCategory, setActiveCategory] = useState<CategoryFilter>(
    order ? 'Current' : 'All'
  );

  useEffect(() => {
    if (visible) {
      setCart(buildInitialCart(order));
      setActiveCategory(order ? 'Current' : 'All');
    }
  }, [visible]);

  const updateQty = (menuId: string, delta: number) => {
    setCart(prev => {
      const next = Math.max(0, (prev[menuId] ?? 0) + delta);
      if (next === 0) {
        const { [menuId]: _, ...rest } = prev;
        return rest;
      }
      return { ...prev, [menuId]: next };
    });
  };

  const filteredItems: MenuItem[] = MENU_ITEMS.filter(item => {
    if (activeCategory === 'Current') return (cart[item.id] ?? 0) > 0;
    if (activeCategory === 'All')     return true;
    return item.category === activeCategory;
  });

  const itemCount  = Object.values(cart).reduce((s, q) => s + q, 0);
  const totalPrice = MENU_ITEMS.reduce(
    (s, m) => s + (cart[m.id] ?? 0) * m.price, 0
  );
  const currentCount = Object.values(cart).filter(q => q > 0).length;

  const handleSave = () => {
    if (itemCount === 0) {
      Alert.alert('Empty Order', 'Please add at least one item.');
      return;
    }
    onSave(buildOrder(cart, table, order));
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      onRequestClose={onClose}
    >
      <SafeAreaView style={styles.safe}>

        {/* ── Header ── */}
        <View style={styles.header}>
          <TouchableOpacity style={styles.closeBtn} onPress={onClose} activeOpacity={0.7}>
            <Text style={styles.closeIcon}>✕</Text>
          </TouchableOpacity>

          <View style={styles.headerMid}>
            <Text style={styles.headerTitle}>
              {order ? 'Modify Order' : 'New Order'}
            </Text>
            <Text style={styles.headerSub}>
              {table.number}
              {order ? ` · ${order.guestCount} guests` : ''}
            </Text>
          </View>

          <View style={styles.tableChip}>
            <Text style={styles.tableChipText}>{table.number}</Text>
          </View>
        </View>

        {/* ── Category filter ── */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.filterScroll}
          contentContainerStyle={styles.filterContent}
        >
          {CATEGORY_FILTERS.map(cat => {
            const isActive = cat === activeCategory;
            const label = cat === 'Current'
              ? `Current${currentCount > 0 ? ` · ${currentCount}` : ''}`
              : cat;
            return (
              <TouchableOpacity
                key={cat}
                style={[styles.chip, isActive && styles.chipActive]}
                onPress={() => setActiveCategory(cat)}
                activeOpacity={0.72}
              >
                <Text style={[styles.chipText, isActive && styles.chipTextActive]}>
                  {label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        <View style={styles.divider} />

        {/* ── Item list ── */}
        <FlatList<MenuItem>
          data={filteredItems}
          keyExtractor={item => item.id}
          style={styles.list}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Text style={styles.emptyText}>
                {activeCategory === 'Current'
                  ? 'No items added yet.\nSwitch to All or a category to add items.'
                  : 'No items in this category.'}
              </Text>
            </View>
          }
          renderItem={({ item }) => {
            const qty = cart[item.id] ?? 0;
            const inOrder = qty > 0;
            return (
              <View style={[styles.itemRow, inOrder && styles.itemRowActive]}>
                {inOrder && <View style={styles.itemAccent} />}

                <Image source={{ uri: item.image }} style={styles.itemImg} />

                <View style={styles.itemInfo}>
                  <Text style={styles.itemName}>{item.name}</Text>
                  <View style={styles.itemMeta}>
                    <Text style={styles.itemPrice}>${item.price.toFixed(2)}</Text>
                    {inOrder && (
                      <Text style={styles.itemSubtotal}>
                        · ${(item.price * qty).toFixed(2)} total
                      </Text>
                    )}
                  </View>
                </View>

                <View style={styles.qtyWrap}>
                  <TouchableOpacity
                    style={[styles.qtyBtn, !inOrder && styles.qtyBtnOff]}
                    onPress={() => updateQty(item.id, -1)}
                    disabled={!inOrder}
                    activeOpacity={0.7}
                  >
                    <Text style={[styles.qtyBtnText, !inOrder && styles.qtyBtnTextOff]}>
                      −
                    </Text>
                  </TouchableOpacity>

                  <Text style={[styles.qtyValue, inOrder && styles.qtyValueActive]}>
                    {qty}
                  </Text>

                  <TouchableOpacity
                    style={styles.qtyBtnAdd}
                    onPress={() => updateQty(item.id, 1)}
                    activeOpacity={0.7}
                  >
                    <Text style={styles.qtyBtnAddText}>+</Text>
                  </TouchableOpacity>
                </View>
              </View>
            );
          }}
        />

        {/* ── Bottom bar ── */}
        <View style={styles.bottomBar}>
          <View style={styles.bottomInfo}>
            <Text style={styles.bottomCount}>
              {itemCount} item{itemCount !== 1 ? 's' : ''}
            </Text>
            <Text style={styles.bottomTotal}>${totalPrice.toFixed(2)}</Text>
          </View>

          <TouchableOpacity
            style={[styles.saveBtn, itemCount === 0 && styles.saveBtnOff]}
            onPress={handleSave}
            activeOpacity={0.8}
          >
            <Text style={styles.saveBtnText}>
              {order ? 'Save Changes' : 'Place Order'}
            </Text>
          </TouchableOpacity>
        </View>

      </SafeAreaView>
    </Modal>
  );
}

// ─── Styles ────────────────────────────────────────────────────────────────

const makeStyles = (c: Colors) => StyleSheet.create({
  safe: { flex: 1, backgroundColor: c.bg },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 10,
    gap: 10,
  },
  closeBtn: {
    width: 32, height: 32, borderRadius: 16,
    backgroundColor: c.btnSecondary,
    borderWidth: 1, borderColor: c.btnSecondaryBorder,
    alignItems: 'center', justifyContent: 'center',
  },
  closeIcon:   { color: c.textSub, fontSize: 14, fontWeight: '700' },
  headerMid:   { flex: 1 },
  headerTitle: { color: c.text, fontSize: 16, fontWeight: '800', letterSpacing: 0.2 },
  headerSub:   { color: c.textSub, fontSize: 12, fontWeight: '500', marginTop: 1 },
  tableChip: {
    backgroundColor: c.accent, borderRadius: 7,
    paddingHorizontal: 8, paddingVertical: 5,
  },
  tableChipText: { color: '#FFFFFF', fontSize: 12, fontWeight: '800', letterSpacing: 0.5 },

  filterScroll:  { flexGrow: 0, paddingHorizontal: 16, marginBottom: 0 },
  filterContent: { gap: 6, paddingRight: 16, paddingBottom: 10 },
  chip: {
    paddingHorizontal: 12, paddingVertical: 5, borderRadius: 16,
    backgroundColor: c.card, borderWidth: 1, borderColor: c.cardBorder,
  },
  chipActive:     { backgroundColor: c.accent, borderColor: c.accent },
  chipText:       { fontSize: 12, fontWeight: '600', color: c.textSub },
  chipTextActive: { color: '#FFFFFF' },

  divider: { height: 1, backgroundColor: c.divider },

  list:        { flex: 1 },
  listContent: { paddingHorizontal: 16, paddingTop: 6, paddingBottom: 12, gap: 4 },

  itemRow: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: c.card, borderRadius: 10,
    marginBottom: 6, borderWidth: 1, borderColor: c.cardBorder,
    overflow: 'hidden', minHeight: 62,
  },
  itemRowActive: { borderColor: c.accentBorder, backgroundColor: c.accentBg },
  itemAccent:    { width: 3, alignSelf: 'stretch', backgroundColor: c.accent },

  itemImg: {
    width: 44, height: 44, borderRadius: 7,
    marginLeft: 8, marginVertical: 8,
    backgroundColor: c.cardBorder,
  },
  itemInfo:    { flex: 1, marginLeft: 10, marginRight: 6, gap: 3 },
  itemName:    { color: c.text, fontSize: 13, fontWeight: '600' },
  itemMeta:    { flexDirection: 'row', alignItems: 'center', gap: 5 },
  itemPrice:   { color: c.textSub, fontSize: 12, fontWeight: '500' },
  itemSubtotal:{ color: c.accent, fontSize: 11, fontWeight: '600' },

  qtyWrap: {
    flexDirection: 'row', alignItems: 'center',
    marginRight: 10, backgroundColor: c.btnSecondary,
    borderRadius: 8, borderWidth: 1, borderColor: c.btnSecondaryBorder,
    overflow: 'hidden',
  },
  qtyBtn:        { width: 30, height: 30, alignItems: 'center', justifyContent: 'center', backgroundColor: c.dangerBg },
  qtyBtnOff:     { backgroundColor: 'transparent' },
  qtyBtnText:    { color: c.danger, fontSize: 16, fontWeight: '700', lineHeight: 20 },
  qtyBtnTextOff: { color: c.textMuted },
  qtyValue:      { width: 28, textAlign: 'center', color: c.textMuted, fontSize: 13, fontWeight: '700' },
  qtyValueActive:{ color: c.text },
  qtyBtnAdd:     { width: 30, height: 30, alignItems: 'center', justifyContent: 'center', backgroundColor: c.accentBg },
  qtyBtnAddText: { color: c.accent, fontSize: 16, fontWeight: '700', lineHeight: 20 },

  empty:     { paddingTop: 48, alignItems: 'center', paddingHorizontal: 32 },
  emptyText: { color: c.textMuted, fontSize: 13, fontWeight: '500', textAlign: 'center', lineHeight: 20 },

  bottomBar: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 16, paddingVertical: 10,
    borderTopWidth: 1, borderTopColor: c.divider,
    backgroundColor: c.bg, gap: 10,
  },
  bottomInfo:  { flex: 1, gap: 2 },
  bottomCount: { color: c.textSub, fontSize: 11, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.5 },
  bottomTotal: { color: c.text, fontSize: 18, fontWeight: '800' },
  saveBtn:     { backgroundColor: c.accent, borderRadius: 10, paddingHorizontal: 16, paddingVertical: 10 },
  saveBtnOff:  { backgroundColor: c.btnSecondary },
  saveBtnText: { color: '#FFFFFF', fontSize: 13, fontWeight: '800', letterSpacing: 0.3 },
});
