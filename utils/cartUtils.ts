import {
  MENU_ITEMS,
  type ItemStatus,
  type MenuItem,
  type Order,
  type OrderItem,
} from '@/data/mockData';
import type { TableInput } from '@/app/orderStore';

export type Cart = Record<string, number>; // menuItemId → quantity

export function buildInitialCart(order: Order | null): Cart {
  if (!order) return {};
  const cart: Cart = {};
  order.items.forEach(item => {
    const match = MENU_ITEMS.find(
      m => m.name.toLowerCase() === item.name.toLowerCase()
    );
    if (match) cart[match.id] = item.quantity;
  });
  return cart;
}

export function buildOrderFromCart(
  cart: Cart,
  table: TableInput,
  existing: Order | null
): Order {
  const newItems: OrderItem[] = Object.entries(cart)
    .filter(([, qty]) => qty > 0)
    .map(([menuId, qty]) => {
      const menuItem = MENU_ITEMS.find(m => m.id === menuId) as MenuItem;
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
    guestName:   table.guestName ?? 'Walk-in Guest',
    timeAgo:     'just now',
  };
}

export function cartItemCount(cart: Cart): number {
  return Object.values(cart).reduce((s, q) => s + q, 0);
}

export function cartSubtotal(cart: Cart): number {
  return MENU_ITEMS.reduce((s, m) => s + (cart[m.id] ?? 0) * m.price, 0);
}
