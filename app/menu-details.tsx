import React from 'react';
import {
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { MENU_ITEMS } from '@/data/mockData';
import { useTheme, type Colors } from '@/lib/theme';
import { IconSymbol } from '@/components/ui/icon-symbol';

export default function MenuDetailsScreen() {
  const router = useRouter();
  const { itemId } = useLocalSearchParams<{ itemId: string }>();
  const { colors } = useTheme();
  const s = makeStyles(colors);
  const item = MENU_ITEMS.find(m => m.id === itemId);

  if (!item) {
    return (
      <SafeAreaView style={s.safe}>
        <View style={s.center}>
          <Text style={s.errorTxt}>Item not found.</Text>
          <TouchableOpacity style={s.backBtnCenter} onPress={() => router.back()} activeOpacity={0.7}>
            <Text style={s.backBtnCenterTxt}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={s.safe}>
      {/* Header */}
      <View style={s.header}>
        <TouchableOpacity style={s.backBtn} onPress={() => router.back()} activeOpacity={0.45} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
          <IconSymbol name="chevron.left" size={22} color={colors.text} />
        </TouchableOpacity>
        <Text style={s.headerTitle} numberOfLines={1}>{item.name}</Text>
        <View style={s.categoryChip}>
          <Text style={s.categoryChipTxt}>{item.category}</Text>
        </View>
      </View>

      <ScrollView
        style={s.scroll}
        contentContainerStyle={s.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Hero image */}
        <View style={s.imageWrap}>
          <Image
            source={{ uri: item.image }}
            style={s.heroImage}
            resizeMode="cover"
          />
          <View style={s.priceOverlay}>
            <Text style={s.priceOverlayTxt}>${item.price.toFixed(2)}</Text>
          </View>
        </View>

        {/* Name & price row */}
        <View style={s.titleRow}>
          <View style={s.titleBlock}>
            <Text style={s.itemName}>{item.name}</Text>
            <Text style={s.itemCategory}>{item.category}</Text>
          </View>
          <View style={s.priceBadge}>
            <Text style={s.priceBadgeTxt}>${item.price.toFixed(2)}</Text>
          </View>
        </View>

        {/* Description */}
        <View style={s.section}>
          <Text style={s.sectionTitle}>Description</Text>
          <View style={s.card}>
            <Text style={s.descriptionTxt}>{item.description}</Text>
          </View>
        </View>

        {/* Ingredients */}
        <View style={s.section}>
          <Text style={s.sectionTitle}>Ingredients</Text>
          <View style={s.ingredientsWrap}>
            {item.ingredients.map((ing, i) => (
              <View key={i} style={s.ingredientChip}>
                <Text style={s.ingredientTxt}>{ing}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Info row */}
        <View style={s.infoRow}>
          <View style={s.infoCard}>
            <Text style={s.infoValue}>${item.price.toFixed(2)}</Text>
            <Text style={s.infoLabel}>Price</Text>
          </View>
          <View style={s.infoCard}>
            <Text style={s.infoValue}>{item.ingredients.length}</Text>
            <Text style={s.infoLabel}>Ingredients</Text>
          </View>
          <View style={s.infoCard}>
            <Text style={s.infoValue}>{item.category}</Text>
            <Text style={s.infoLabel}>Category</Text>
          </View>
        </View>
      </ScrollView>

      {/* Back to menu button */}
      <View style={s.footer}>
        <TouchableOpacity style={s.menuBtn} onPress={() => router.back()} activeOpacity={0.85}>
          <Text style={s.menuBtnTxt}>← Back to Menu</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const makeStyles = (c: Colors) => StyleSheet.create({
  safe:   { flex: 1, backgroundColor: c.bg },
  scroll: { flex: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 14 },
  errorTxt:        { color: c.textSub, fontSize: 14 },
  backBtnCenter:   { backgroundColor: c.accent, borderRadius: 10, paddingHorizontal: 16, paddingVertical: 8 },
  backBtnCenterTxt:{ color: '#fff', fontWeight: '700', fontSize: 13 },

  header: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 16, paddingTop: 12, paddingBottom: 10,
    gap: 10, borderBottomWidth: 1, borderBottomColor: c.divider,
  },
  backBtn: {
    width: 38, height: 38, borderRadius: 19,
    backgroundColor: c.btnSecondary,
    alignItems: 'center', justifyContent: 'center',
  },
  headerTitle: { flex: 1, color: c.text, fontSize: 15, fontWeight: '800' },
  categoryChip: {
    backgroundColor: c.accentBg, borderRadius: 8,
    paddingHorizontal: 8, paddingVertical: 4,
    borderWidth: 1, borderColor: c.accentBorder,
  },
  categoryChipTxt: { color: c.accent, fontSize: 11, fontWeight: '700' },

  content: { paddingBottom: 20 },

  imageWrap: {
    marginHorizontal: 16, marginTop: 14,
    borderRadius: 16, overflow: 'hidden', position: 'relative',
  },
  heroImage: { width: '100%', height: 200, backgroundColor: c.card },
  priceOverlay: {
    position: 'absolute', bottom: 10, right: 10,
    backgroundColor: c.accent, borderRadius: 10,
    paddingHorizontal: 12, paddingVertical: 5,
  },
  priceOverlayTxt: { color: '#fff', fontSize: 15, fontWeight: '800' },

  titleRow:   { flexDirection: 'row', alignItems: 'center', marginHorizontal: 16, marginTop: 12, gap: 10 },
  titleBlock: { flex: 1, gap: 2 },
  itemName:     { color: c.text, fontSize: 18, fontWeight: '800', letterSpacing: 0.2 },
  itemCategory: { color: c.textSub, fontSize: 12, fontWeight: '500' },
  priceBadge: {
    backgroundColor: c.accentBg, borderRadius: 10,
    paddingHorizontal: 12, paddingVertical: 6,
    borderWidth: 1, borderColor: c.accentBorder,
  },
  priceBadgeTxt: { color: c.accent, fontSize: 16, fontWeight: '800' },

  section:      { marginHorizontal: 16, marginTop: 14, gap: 8 },
  sectionTitle: { color: c.text, fontSize: 13, fontWeight: '800', letterSpacing: 0.2 },
  card: {
    backgroundColor: c.card, borderRadius: 12,
    padding: 13, borderWidth: 1, borderColor: c.cardBorder,
  },
  descriptionTxt: { color: c.textSub, fontSize: 13, fontWeight: '400', lineHeight: 20 },

  ingredientsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  ingredientChip: {
    backgroundColor: c.card, borderRadius: 16,
    paddingHorizontal: 10, paddingVertical: 5,
    borderWidth: 1, borderColor: c.cardBorderStrong,
  },
  ingredientTxt: { color: c.text, fontSize: 12, fontWeight: '600' },

  infoRow: { flexDirection: 'row', marginHorizontal: 16, marginTop: 14, gap: 8 },
  infoCard: {
    flex: 1, backgroundColor: c.card, borderRadius: 12,
    padding: 11, alignItems: 'center', gap: 3,
    borderWidth: 1, borderColor: c.cardBorder,
  },
  infoValue: { color: c.text, fontSize: 13, fontWeight: '800', textAlign: 'center' },
  infoLabel: { color: c.textSub, fontSize: 10, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.8 },

  footer: {
    padding: 12, borderTopWidth: 1, borderTopColor: c.divider, backgroundColor: c.bg,
  },
  menuBtn: {
    backgroundColor: c.btnSecondary, borderRadius: 12,
    paddingVertical: 11, alignItems: 'center',
    borderWidth: 1, borderColor: c.btnSecondaryBorder,
  },
  menuBtnTxt: { color: c.text, fontSize: 13, fontWeight: '700' },
});
