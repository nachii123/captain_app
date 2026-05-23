// const BASE_URL = 'http://localhost:8080/dine_in_customer';
const BASE_URL = 'https://scan-dine-backend-1.onrender.com/dine_in_customer';
// Replace 192.168.x.x with your actual computer IP address
// const BASE_URL = 'http://192.168.0.122:8080/dine_in_customer';

export interface RegisterPayload {
  name: string;
  mobile: string;
  email: string;
  password: string;
  restaurantId: string;
}

export interface LoginPayload {
  loginIdentifier: string;
  password: string;
}

interface ApiCaptain {
  id: string;
  name: string;
  mobile: string;
  email: string;
  restaurantId: string;
}

export interface AuthResponse {
  status: string;
  message: string;
  data: {
    captain: ApiCaptain;
    token: string;
  };
}

// Safely parse JSON — returns null if the body is not valid JSON
// (e.g. Render free-tier cold-start sends a partial/non-JSON wake-up response)
async function safeJson(res: Response): Promise<any> {
  const text = await res.text();
  try { return JSON.parse(text); } catch { return null; }
}

async function post<T>(path: string, body: object): Promise<T> {
  const res = await fetch(`${BASE_URL}/api/captain/auth${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', accept: '*/*' },
    body: JSON.stringify(body),
  });
  const json = await safeJson(res);
  if (!res.ok) throw new Error(json?.message ?? `HTTP ${res.status}`);
  if (json === null) throw new Error('Server returned an invalid response. Please try again.');
  return json as T;
}

export const registerCaptain = (p: RegisterPayload) =>
  post<AuthResponse>('/register', p);

export const loginCaptain = (p: LoginPayload) =>
  post<AuthResponse>('/login', p);

// ─── Pending orders ────────────────────────────────────────────────────────

export interface ApiPendingOrderItem {
  id:           string;
  imageUrl:     string;
  menuItemId:   string;
  menuItemName: string;
  notes:        string;
  quantity:     number;
  status:       string;
  totalPrice:   number;
  unitPrice:    number;
}

export interface ApiPendingOrder {
  captainId:      string | null;
  captainName:    string | null;
  createdAt:      string;
  customerId:     string;
  customerName:   string | null;
  customerMobile: string | null;
  id:             string;
  items:          ApiPendingOrderItem[];
  notes:          string;
  restaurantId:   string;
  sessionId:      string;
  status:         string;
  tableId:        string;
  tableNumber:    string | null;
  totalAmount:    number;
}

async function authHeaders(): Promise<HeadersInit> {
  const { getToken } = await import('@/lib/auth');
  const token = getToken();
  if (!token) {
    throw new SessionExpiredError();
  }

  const authorization = token.startsWith('Bearer ') ? token : `Bearer ${token}`;
  return { accept: '*/*', Authorization: authorization };
}

// Thrown when the server returns 403 or the token is missing.
// Screens catch this to clear the session and redirect to login.
export class SessionExpiredError extends Error {
  constructor() { super('Session expired. Please log in again.'); }
}

async function checkAuth(res: Response): Promise<void> {
  if (res.status === 403 || res.status === 401) {
    const { clearSession } = await import('@/lib/auth');
    await clearSession();
    throw new SessionExpiredError();
  }
}

// ─── Tables ────────────────────────────────────────────────────────────────

export interface ApiTable {
  id:                string;
  tableNumber:       string;
  capacity:          number;
  floor:             string | number;
  status:            'AVAILABLE' | 'OCCUPIED';
  active:            boolean;
  activeSessionId:   string | null;
  pendingOrderCount: number;
  billRequested:     boolean;
  billRequestedAt:   string | null;
  waiterCalled:      boolean;
  waiterCalledAt:    string | null;
}

export async function acknowledgeBill(sessionId: string): Promise<void> {
  const res = await fetch(`${BASE_URL}/api/v1/captain/sessions/${sessionId}/acknowledge-bill`, {
    method: 'PUT',
    headers: await authHeaders(),
  });
  if (!res.ok) {
    const json = await res.json().catch(() => ({}));
    throw new Error(json?.message ?? `HTTP ${res.status}`);
  }
}

export async function acknowledgeWaiter(sessionId: string): Promise<void> {
  const res = await fetch(`${BASE_URL}/api/v1/captain/sessions/${sessionId}/acknowledge-waiter`, {
    method: 'PUT',
    headers: await authHeaders(),
  });
  if (!res.ok) {
    const json = await res.json().catch(() => ({}));
    throw new Error(json?.message ?? `HTTP ${res.status}`);
  }
}

export async function fetchTables(restaurantId: string): Promise<ApiTable[]> {
  const res = await fetch(`${BASE_URL}/api/v1/captain/${restaurantId}/tables`, {
    headers: await authHeaders(),
  });
  await checkAuth(res);
  const json = await safeJson(res);
  if (!res.ok) throw new Error(json?.message ?? `HTTP ${res.status}`);
  if (!Array.isArray(json)) throw new Error('Server is waking up, please wait a moment…');
  return json as ApiTable[];
}

// ─── Pending orders ────────────────────────────────────────────────────────

export async function fetchSessionOrders(sessionId: string): Promise<ApiPendingOrder[]> {
  const res = await fetch(`${BASE_URL}/api/v1/captain/sessions/${sessionId}/orders`, {
    headers: await authHeaders(),
  });
  await checkAuth(res);
  const json = await safeJson(res);
  if (!res.ok) throw new Error(json?.message ?? `HTTP ${res.status}`);
  if (!Array.isArray(json)) return [];
  return json as ApiPendingOrder[];
}

export async function fetchActiveOrders(restaurantId: string): Promise<ApiPendingOrder[]> {
  const activeStatuses = new Set(['ACCEPTED', 'PREPARING', 'READY', 'SERVED']);
  const tables = await fetchTables(restaurantId);
  const activeTables = tables.filter(t => t.active && t.activeSessionId);

  const ordersBySession = await Promise.all(
    activeTables.map(async table => {
      const orders = await fetchSessionOrders(table.activeSessionId!);
      return orders.map(order => ({
        ...order,
        tableId: order.tableId || table.id,
        tableNumber: order.tableNumber ?? table.tableNumber,
      }));
    })
  );

  return ordersBySession
    .flat()
    .filter(order => activeStatuses.has(order.status.toUpperCase()));
}


export async function fetchPendingOrders(restaurantId: string): Promise<ApiPendingOrder[]> {
  const res = await fetch(`${BASE_URL}/api/v1/captain/orders/pending/${restaurantId}`, {
    headers: await authHeaders(),
  });
  await checkAuth(res);
  const json = await safeJson(res);
  if (!res.ok) throw new Error(json?.message ?? `HTTP ${res.status}`);
  if (!Array.isArray(json)) throw new Error('Server is waking up, please wait a moment…');
  return json as ApiPendingOrder[];
}


export async function acceptOrder(orderId: string): Promise<void> {
  const res = await fetch(`${BASE_URL}/api/v1/captain/orders/${orderId}/accept`, {
    method: 'PUT',
    headers: await authHeaders(),
  });
  if (!res.ok) {
    const json = await res.json().catch(() => ({}));
    throw new Error(json?.message ?? `HTTP ${res.status}`);
  }
}

export async function rejectOrder(orderId: string, reason: string): Promise<void> {
  const res = await fetch(`${BASE_URL}/api/v1/captain/orders/${orderId}/reject`, {
    method: 'PUT',
    headers: { ...await authHeaders(), 'Content-Type': 'application/json' },
    body: JSON.stringify({ reason }),
  });
  if (!res.ok) {
    const json = await res.json().catch(() => ({}));
    throw new Error(json?.message ?? `HTTP ${res.status}`);
  }
}

export async function markOrderPreparing(orderId: string): Promise<void> {
  const res = await fetch(`${BASE_URL}/api/v1/captain/orders/${orderId}/preparing`, {
    method: 'PUT',
    headers: await authHeaders(),
  });
  if (!res.ok) {
    const json = await res.json().catch(() => ({}));
    throw new Error(json?.message ?? `HTTP ${res.status}`);
  }
}

export async function markOrderReady(orderId: string): Promise<void> {
  const res = await fetch(`${BASE_URL}/api/v1/captain/orders/${orderId}/ready`, {
    method: 'PUT',
    headers: await authHeaders(),
  });
  if (!res.ok) {
    const json = await res.json().catch(() => ({}));
    throw new Error(json?.message ?? `HTTP ${res.status}`);
  }
}

export async function markOrderItemServed(orderId: string, itemId: string): Promise<void> {
  const res = await fetch(`${BASE_URL}/api/v1/captain/orders/${orderId}/items/${itemId}/serve`, {
    method: 'PUT',
    headers: await authHeaders(),
  });
  if (!res.ok) {
    const json = await res.json().catch(() => ({}));
    throw new Error(json?.message ?? `HTTP ${res.status}`);
  }
}

export function decodeJwt(token: string): Record<string, string> {
  try {
    const payload = token.split('.')[1];
    const base64 = payload.replace(/-/g, '+').replace(/_/g, '/');
    return JSON.parse(atob(base64));
  } catch {
    return {};
  }
}

// ─── Captain creates session for a walk-in guest ───────────────────────────

export interface CreateSessionResponse {
  id: string;
  tableId: string;
  tableNumber: string;
  restaurantId: string;
  customerCount: number;
  startTime: string;
  status: string;
  canPlaceOrder: boolean;
  sessionCreated: boolean;
  tableStatus: string;
  message?: string;
}

export async function createCaptainSession(
  tableId: string,
  customerCount: number,
): Promise<CreateSessionResponse> {
  const res = await fetch(
    `${BASE_URL}/api/v1/captain/tables/${tableId}/session?customerCount=${customerCount}`,
    { method: 'POST', headers: await authHeaders() },
  );
  await checkAuth(res);
  const json = await safeJson(res);
  if (!res.ok) throw new Error(json?.message ?? `HTTP ${res.status}`);
  return json as CreateSessionResponse;
}

// ─── Captain places order on behalf of a guest ────────────────────────────

export interface GuestOrderItem {
  menuItemId: string;
  quantity: number;
  notes?: string;
}

export interface PlaceGuestOrderPayload {
  sessionId: string;
  restaurantId: string;
  guestName?: string;
  guestMobile?: string;
  notes?: string;
  items: GuestOrderItem[];
}

export async function placeGuestOrder(payload: PlaceGuestOrderPayload): Promise<void> {
  const res = await fetch(`${BASE_URL}/api/v1/captain/orders/guest`, {
    method: 'POST',
    headers: { ...await authHeaders(), 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  await checkAuth(res);
  const json = await safeJson(res);
  if (!res.ok) throw new Error(json?.message ?? `HTTP ${res.status}`);
}

// ─── Restaurant menu (for guest order item picker) ─────────────────────────

export interface ApiRestaurantMenuItem {
  id: string;
  name: string;
  price: number;
  category: string;   // populated from the parent category name
  imageUrl?: string;
  description?: string;
  foodType?: 'VEG' | 'NON_VEG';
}

interface ApiMenuCategory {
  id: string;
  name: string;
  imageUrl?: string;
  items: Omit<ApiRestaurantMenuItem, 'category'>[];
}

interface ApiMenuResponse {
  categories: ApiMenuCategory[];
  restaurantId: string;
  restaurantName: string;
}

export async function fetchRestaurantMenu(restaurantId: string): Promise<ApiRestaurantMenuItem[]> {
  const res = await fetch(`${BASE_URL}/api/v1/restaurants/${restaurantId}/menu`, {
    headers: await authHeaders(),
  });
  await checkAuth(res);
  const json = await safeJson(res);
  if (!res.ok) throw new Error(json?.message ?? `HTTP ${res.status}`);

  // Response shape: { categories: [{ name, items: [...] }] }
  const categories: ApiMenuCategory[] = (json as ApiMenuResponse)?.categories ?? [];
  return categories.flatMap(cat =>
    (cat.items ?? []).map(item => ({ ...item, category: cat.name }))
  );
}
