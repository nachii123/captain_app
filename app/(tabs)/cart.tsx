import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
    Image,
    SafeAreaView,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';
import { clearCart, getCartItems, getCartTotal, subscribeCart, updateQuantity } from '../cart';

export default function CartScreen() {
  const router = useRouter();
  const [cartItems, setCartItems] = useState(() => getCartItems());
  const [total, setTotal] = useState(() => getCartTotal());

  useEffect(() => {
    const unsubscribe = subscribeCart(() => {
      setCartItems(getCartItems());
      setTotal(getCartTotal());
    });
    return unsubscribe;
  }, []);

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" backgroundColor="#0A1208" />
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>Your Cart</Text>

        {cartItems.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyTitle}>Cart is empty</Text>
            <Text style={styles.emptySubtitle}>Add delicious items from home to start your order.</Text>
            <TouchableOpacity style={styles.shopButton} onPress={() => router.push('/home')}>
              <Text style={styles.shopButtonText}>Browse Menu</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <>
            {cartItems.map(({ item, quantity }) => (
              <View key={item.id} style={styles.itemCard}>
                <Image source={{ uri: item.image }} style={styles.itemImage} />
                <View style={styles.itemInfo}>
                  <Text style={styles.itemTitle}>{item.title}</Text>
                  <Text style={styles.itemSubtitle}>{item.subtitle}</Text>
                  <Text style={styles.itemPrice}>${(item.price * quantity).toFixed(2)}</Text>
                </View>
                <View style={styles.quantityRow}>
                  <TouchableOpacity
                    hitSlop={{ top: 14, bottom: 14, left: 14, right: 14 }}
                    style={styles.qtyButton}
                    onPress={() => updateQuantity(item.id, -1)}
                  >
                    <Text style={styles.qtyButtonText}>−</Text>
                  </TouchableOpacity>
                  <Text style={styles.qtyValue}>{quantity}</Text>
                  <TouchableOpacity
                    hitSlop={{ top: 14, bottom: 14, left: 14, right: 14 }}
                    style={styles.qtyButton}
                    onPress={() => updateQuantity(item.id, 1)}
                  >
                    <Text style={styles.qtyButtonText}>+</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))}

            <View style={styles.summaryCard}>
              <Text style={styles.summaryLabel}>Total</Text>
              <Text style={styles.summaryValue}>${total.toFixed(2)}</Text>
            </View>

            <TouchableOpacity style={styles.checkoutButton}>
              <Text style={styles.checkoutButtonText}>Proceed to Checkout</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.clearButton} onPress={clearCart}>
              <Text style={styles.clearButtonText}>Clear Cart</Text>
            </TouchableOpacity>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#0A1208',
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 120,
  },
  title: {
    color: '#F0F7EE',
    fontSize: 28,
    fontWeight: '800',
    marginBottom: 20,
  },
  emptyState: {
    alignItems: 'center',
    marginTop: 60,
  },
  emptyTitle: {
    color: '#F0F7EE',
    fontSize: 22,
    fontWeight: '800',
    marginBottom: 8,
  },
  emptySubtitle: {
    color: '#A0B89A',
    fontSize: 15,
    textAlign: 'center',
    marginBottom: 24,
    maxWidth: 260,
  },
  shopButton: {
    backgroundColor: '#2D5A27',
    paddingVertical: 14,
    paddingHorizontal: 30,
    borderRadius: 18,
  },
  shopButtonText: {
    color: '#ffffff',
    fontWeight: '700',
  },
  itemCard: {
    backgroundColor: 'rgba(124,179,66,0.06)',
    borderRadius: 24,
    padding: 18,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: 'rgba(124,179,66,0.12)',
  },
  itemImage: {
    width: '100%',
    height: 180,
    borderRadius: 20,
    marginBottom: 16,
    backgroundColor: 'rgba(124,179,66,0.10)',
  },
  itemInfo: {
    marginBottom: 16,
  },
  itemTitle: {
    color: '#F0F7EE',
    fontSize: 18,
    fontWeight: '800',
    marginBottom: 6,
  },
  itemSubtitle: {
    color: '#A0B89A',
    marginBottom: 8,
  },
  itemPrice: {
    color: '#7CB342',
    fontSize: 16,
    fontWeight: '700',
  },
  quantityRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  qtyButton: {
    width: 36,
    height: 36,
    borderRadius: 14,
    backgroundColor: 'rgba(124,179,66,0.14)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  qtyButtonText: {
    color: '#7CB342',
    fontSize: 18,
    fontWeight: '800',
  },
  qtyValue: {
    color: '#F0F7EE',
    fontSize: 16,
    fontWeight: '700',
    marginHorizontal: 16,
    minWidth: 24,
    textAlign: 'center',
  },
  summaryCard: {
    backgroundColor: 'rgba(124,179,66,0.06)',
    borderRadius: 24,
    padding: 18,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: 'rgba(124,179,66,0.12)',
  },
  summaryLabel: {
    color: '#A0B89A',
    fontSize: 14,
    marginBottom: 8,
  },
  summaryValue: {
    color: '#F0F7EE',
    fontSize: 22,
    fontWeight: '800',
  },
  checkoutButton: {
    backgroundColor: '#2D5A27',
    borderRadius: 22,
    paddingVertical: 16,
    alignItems: 'center',
    marginBottom: 12,
  },
  checkoutButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '700',
  },
  clearButton: {
    borderWidth: 1,
    borderColor: 'rgba(124,179,66,0.25)',
    borderRadius: 22,
    paddingVertical: 16,
    alignItems: 'center',
  },
  clearButtonText: {
    color: '#A0B89A',
    fontSize: 15,
    fontWeight: '700',
  },
});
