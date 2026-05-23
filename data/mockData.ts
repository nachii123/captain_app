export type TableStatus  = 'available' | 'occupied' | 'reserved';
export type OrderStatus  = 'incoming' | 'preparing' | 'ready' | 'served';
export type ItemStatus   = 'pending' | 'cooking' | 'ready';
export type BadgeStatus  = TableStatus | OrderStatus | ItemStatus;
export type MenuCategory = 'Starters' | 'Mains' | 'Grills' | 'Desserts' | 'Drinks';

// ─── Interfaces ────────────────────────────────────────────────────────────

export interface Table {
  id: string;
  number: string;
  status: TableStatus;
  capacity: number;
  active?: boolean;
  guestCount?: number;
  orderId?: string;
  sessionId?: string;
  pendingOrderCount?: number;
  billRequested?: boolean;
  waiterCalled?: boolean;
}

export interface MenuItem {
  id: string;
  name: string;
  price: number;
  category: MenuCategory;
  image: string;
  description: string;
  ingredients: string[];
}

export interface OrderItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  status: ItemStatus;
  image: string;
}

export interface Order {
  id: string;
  tableId: string;
  tableNumber: string;
  status: OrderStatus;
  items: OrderItem[];
  total: number;
  guestCount: number;
  guestName?: string;
  guestPhone?: string;
  timeAgo: string;
}

// ─── Tables ────────────────────────────────────────────────────────────────

export const TABLES: Table[] = [
  { id: '1',  number: 'T-01', status: 'available', capacity: 4 },
  { id: '2',  number: 'T-02', status: 'occupied',  capacity: 2, guestCount: 2, orderId: 'ORD-001' },
  { id: '3',  number: 'T-03', status: 'reserved',  capacity: 6 },
  { id: '4',  number: 'T-04', status: 'available', capacity: 4 },
  { id: '5',  number: 'T-05', status: 'occupied',  capacity: 4, guestCount: 3, orderId: 'ORD-002' },
  { id: '6',  number: 'T-06', status: 'available', capacity: 2 },
  { id: '7',  number: 'T-07', status: 'occupied',  capacity: 8, guestCount: 6, orderId: 'ORD-003' },
  { id: '8',  number: 'T-08', status: 'reserved',  capacity: 4 },
  { id: '9',  number: 'T-09', status: 'available', capacity: 4 },
  { id: '10', number: 'T-10', status: 'occupied',  capacity: 2, guestCount: 1, orderId: 'ORD-004' },
  { id: '11', number: 'T-11', status: 'available', capacity: 6 },
  { id: '12', number: 'T-12', status: 'reserved',  capacity: 4 },
];

// ─── Full Menu ─────────────────────────────────────────────────────────────

export const MENU_ITEMS: MenuItem[] = [
  // Starters
  {
    id: 'M-01', name: 'Bruschetta', price: 9.50, category: 'Starters',
    image: 'https://images.unsplash.com/photo-1572695157366-5e585ab2b69f?w=400',
    description: 'Crispy toasted bread topped with fresh vine tomatoes, hand-torn basil, and a drizzle of extra-virgin olive oil. A classic Italian antipasto with a light balsamic glaze finish.',
    ingredients: ['Sourdough bread', 'Cherry tomatoes', 'Fresh basil', 'Extra virgin olive oil', 'Balsamic glaze', 'Garlic', 'Sea salt', 'Black pepper'],
  },
  {
    id: 'M-02', name: 'Soup of the Day', price: 8.00, category: 'Starters',
    image: 'https://images.unsplash.com/photo-1547592180-85f173990554?w=400',
    description: 'A chef-crafted seasonal soup made from the freshest market ingredients. Served piping hot with a side of crusty artisan bread and herb-infused cream.',
    ingredients: ['Seasonal vegetables', 'Homemade stock', 'Fresh cream', 'Herbs & spices', 'Artisan bread', 'Butter'],
  },
  {
    id: 'M-03', name: 'Caesar Salad', price: 14.00, category: 'Starters',
    image: 'https://images.unsplash.com/photo-1512852939750-1305098529bf?w=400',
    description: 'Crisp romaine lettuce tossed in our house Caesar dressing with shaved Parmesan, house-made croutons, and a hint of anchovy. A timeless classic done right.',
    ingredients: ['Romaine lettuce', 'Parmesan cheese', 'House croutons', 'Caesar dressing', 'Anchovies', 'Lemon juice', 'Dijon mustard', 'Garlic'],
  },
  {
    id: 'M-04', name: 'Garlic Bread', price: 7.00, category: 'Starters',
    image: 'https://images.unsplash.com/photo-1619895862022-09114b41f16f?w=400',
    description: 'Thick-cut artisan baguette slathered with house garlic-herb butter and baked to golden perfection. Topped with a sprinkle of fresh parsley.',
    ingredients: ['Artisan baguette', 'Garlic butter', 'Fresh parsley', 'Mozzarella', 'Olive oil', 'Sea salt'],
  },
  // Mains
  {
    id: 'M-05', name: 'Ribeye Steak', price: 42.00, category: 'Mains',
    image: 'https://images.unsplash.com/photo-1546833998-877b37c2e5c6?w=400',
    description: 'A prime 300g ribeye, dry-aged for 28 days and cooked to your preference on a cast-iron grill. Served with truffle butter, roasted garlic, and seasonal vegetables.',
    ingredients: ['300g Ribeye steak', 'Truffle butter', 'Roasted garlic', 'Rosemary', 'Thyme', 'Sea salt', 'Black pepper', 'Seasonal vegetables'],
  },
  {
    id: 'M-06', name: 'Grilled Salmon', price: 36.00, category: 'Mains',
    image: 'https://images.unsplash.com/photo-1467003909585-2f8a72700288?w=400',
    description: 'Atlantic salmon fillet grilled over an open flame, served with a lemon-caper beurre blanc, wilted spinach, and herb-roasted new potatoes.',
    ingredients: ['Atlantic salmon', 'Lemon', 'Capers', 'Beurre blanc', 'Baby spinach', 'New potatoes', 'Dill', 'Olive oil'],
  },
  {
    id: 'M-07', name: 'Truffle Risotto', price: 28.00, category: 'Mains',
    image: 'https://images.unsplash.com/photo-1476124369491-e7addf5db371?w=400',
    description: 'Slow-stirred Arborio rice finished with aged Parmesan, a generous shaving of black truffle, and a drizzle of truffle oil. Rich, creamy, and deeply aromatic.',
    ingredients: ['Arborio rice', 'Black truffle', 'Parmesan cheese', 'Truffle oil', 'White wine', 'Shallots', 'Vegetable stock', 'Butter'],
  },
  {
    id: 'M-08', name: 'Mushroom Pasta', price: 22.00, category: 'Mains',
    image: 'https://images.unsplash.com/photo-1563379926898-05f4575a45d8?w=400',
    description: 'House-made tagliatelle tossed with a medley of wild mushrooms, garlic, white wine, and a touch of cream. Finished with shaved Pecorino and fresh thyme.',
    ingredients: ['Fresh tagliatelle', 'Wild mushrooms', 'Garlic', 'White wine', 'Double cream', 'Pecorino', 'Fresh thyme', 'Olive oil'],
  },
  {
    id: 'M-09', name: 'Chicken Piccata', price: 26.00, category: 'Mains',
    image: 'https://images.unsplash.com/photo-1606755962773-d324e0a13086?w=400',
    description: 'Tender pan-seared chicken breast in a bright lemon-caper butter sauce. Served with sautéed broccolini and a side of creamy mashed potato.',
    ingredients: ['Chicken breast', 'Lemon', 'Capers', 'Butter', 'White wine', 'Garlic', 'Broccolini', 'Mashed potato'],
  },
  // Grills
  {
    id: 'M-10', name: 'BBQ Ribs', price: 38.00, category: 'Grills',
    image: 'https://images.unsplash.com/photo-1544025162-d76694265947?w=400',
    description: 'Fall-off-the-bone pork ribs slow-smoked for 8 hours and finished with our signature BBQ glaze. Served with house-made coleslaw and crispy fries.',
    ingredients: ['Pork ribs', 'House BBQ sauce', 'Brown sugar', 'Smoked paprika', 'Garlic powder', 'Coleslaw', 'Fries', 'Apple cider vinegar'],
  },
  {
    id: 'M-11', name: 'Chicken Wings', price: 18.00, category: 'Grills',
    image: 'https://images.unsplash.com/photo-1567620832903-9fc6debc209f?w=400',
    description: 'Crispy double-fried chicken wings tossed in your choice of buffalo, honey-garlic, or smoky BBQ sauce. Served with blue cheese dip and celery sticks.',
    ingredients: ['Chicken wings', 'Buffalo sauce', 'Honey', 'Garlic', 'Butter', 'Blue cheese dip', 'Celery', 'Spring onion'],
  },
  {
    id: 'M-12', name: 'Lamb Chops', price: 44.00, category: 'Grills',
    image: 'https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?w=400',
    description: 'French-trimmed lamb chops marinated in rosemary and garlic, grilled to pink perfection. Served with a red wine jus, dauphinoise potatoes, and asparagus.',
    ingredients: ['Lamb chops', 'Rosemary', 'Garlic', 'Red wine jus', 'Dauphinoise potatoes', 'Asparagus', 'Dijon mustard', 'Olive oil'],
  },
  // Desserts
  {
    id: 'M-13', name: 'Gold Leaf Fondant', price: 18.00, category: 'Desserts',
    image: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=400',
    description: 'A warm dark chocolate fondant with a molten centre, adorned with edible gold leaf. Served with a quenelle of Madagascar vanilla bean ice cream.',
    ingredients: ['Dark chocolate 70%', 'Edible gold leaf', 'Butter', 'Eggs', 'Caster sugar', 'Plain flour', 'Vanilla ice cream', 'Cocoa powder'],
  },
  {
    id: 'M-14', name: 'Crème Brûlée', price: 12.00, category: 'Desserts',
    image: 'https://images.unsplash.com/photo-1470124182917-cc6e71b22ecc?w=400',
    description: 'Silky vanilla custard baked in a water bath and finished with a perfectly caramelised sugar crust. Served with seasonal fresh berries and a mint sprig.',
    ingredients: ['Double cream', 'Egg yolks', 'Vanilla pod', 'Caster sugar', 'Fresh berries', 'Mint'],
  },
  {
    id: 'M-15', name: 'Tiramisu', price: 10.00, category: 'Desserts',
    image: 'https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?w=400',
    description: 'Classic Italian tiramisu with espresso-soaked ladyfingers layered with mascarpone cream and dusted with fine cocoa powder. Made fresh daily.',
    ingredients: ['Mascarpone', 'Ladyfingers', 'Espresso', 'Eggs', 'Caster sugar', 'Cocoa powder', 'Marsala wine', 'Dark chocolate'],
  },
  // Drinks
  {
    id: 'M-16', name: 'Fresh Lemonade', price: 6.00, category: 'Drinks',
    image: 'https://images.unsplash.com/photo-1621263764928-df1444c5e859?w=400',
    description: 'House-pressed lemonade made with freshly squeezed lemons, cane sugar syrup, and sparkling water. Served over ice with a sprig of fresh mint.',
    ingredients: ['Fresh lemons', 'Cane sugar syrup', 'Sparkling water', 'Fresh mint', 'Ice'],
  },
  {
    id: 'M-17', name: 'Mocktail', price: 8.00, category: 'Drinks',
    image: 'https://images.unsplash.com/photo-1544145945-f90425340c7e?w=400',
    description: 'A vibrant, alcohol-free cocktail crafted with seasonal fruit juices, house-made syrups, and sparkling water. Ask your captain for today\'s special blend.',
    ingredients: ['Seasonal fruit juice', 'House syrup', 'Sparkling water', 'Fresh fruit', 'Mint', 'Ice'],
  },
  {
    id: 'M-18', name: 'Sparkling Water', price: 4.00, category: 'Drinks',
    image: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=400',
    description: 'Premium chilled sparkling mineral water served in a chilled glass with a wedge of lemon or lime on request.',
    ingredients: ['Sparkling mineral water', 'Lemon / Lime wedge', 'Ice'],
  },
];

// ─── Order items used in seed orders ──────────────────────────────────────

const SEED_ITEMS: OrderItem[] = [
  { id: 'ITEM-1', name: 'Ribeye Steak',     price: 42.00, quantity: 2, status: 'cooking', image: 'https://images.unsplash.com/photo-1546833998-877b37c2e5c6?w=120' },
  { id: 'ITEM-2', name: 'Truffle Risotto',  price: 28.00, quantity: 1, status: 'ready',   image: 'https://images.unsplash.com/photo-1476124369491-e7addf5db371?w=120' },
  { id: 'ITEM-3', name: 'Caesar Salad',     price: 14.00, quantity: 1, status: 'ready',   image: 'https://images.unsplash.com/photo-1512852939750-1305098529bf?w=120' },
  { id: 'ITEM-4', name: 'Gold Leaf Fondant',price: 18.00, quantity: 2, status: 'pending', image: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=120' },
  { id: 'ITEM-5', name: 'Grilled Salmon',   price: 36.00, quantity: 1, status: 'cooking', image: 'https://images.unsplash.com/photo-1467003909585-2f8a72700288?w=120' },
  { id: 'ITEM-6', name: 'Mushroom Pasta',   price: 22.00, quantity: 2, status: 'ready',   image: 'https://images.unsplash.com/photo-1563379926898-05f4575a45d8?w=120' },
];

// ─── Orders ────────────────────────────────────────────────────────────────

export const ORDERS: Order[] = [
  {
    id: 'ORD-001', tableId: '2', tableNumber: 'T-02', status: 'incoming',
    items: [SEED_ITEMS[0], SEED_ITEMS[1], SEED_ITEMS[2]],
    total: 140.00, guestCount: 2, guestName: 'Emma Johnson',
    guestPhone: '+1 (555) 201-4892', timeAgo: '2 min ago',
  },
  {
    id: 'ORD-002', tableId: '5', tableNumber: 'T-05', status: 'preparing',
    items: [SEED_ITEMS[3], SEED_ITEMS[4]],
    total: 72.00, guestCount: 3, guestName: 'Michael Chen',
    guestPhone: '+1 (555) 348-7761', timeAgo: '8 min ago',
  },
  {
    id: 'ORD-003', tableId: '7', tableNumber: 'T-07', status: 'ready',
    items: [SEED_ITEMS[5], SEED_ITEMS[0]],
    total: 128.00, guestCount: 6, guestName: 'The Williams Party',
    guestPhone: '+1 (555) 512-3309', timeAgo: '15 min ago',
  },
  {
    id: 'ORD-004', tableId: '10', tableNumber: 'T-10', status: 'incoming',
    items: [SEED_ITEMS[1], SEED_ITEMS[2]],
    total: 42.00, guestCount: 1, guestName: 'Sarah Mitchell',
    guestPhone: '+1 (555) 674-0023', timeAgo: '1 min ago',
  },
];
