import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';

import { api } from '@/lib/api';
import { useAuth } from '@/lib/auth';

export type ArtworkRef = { uri: string; name: string };

export type StickerOptions = { shape: string; material: string; sizeCm: number };

export type CartLine = {
  id: string;
  productSlug: string;
  productName: string;
  summary: string;
  qty: number;
  /** Total for this line, in rupees. The server recomputes it when the order is placed. */
  lineTotal: number;
  options?: StickerOptions;
  artwork?: ArtworkRef;
};

export type Address = {
  name: string;
  phone: string;
  line1: string;
  city: string;
  state: string;
  pincode: string;
};

export type OrderLine = Omit<CartLine, 'id' | 'artwork'> & { artworkName?: string };

export type Order = {
  id: string;
  placedAt: string;
  status: 'received' | 'in_production' | 'shipped' | 'delivered' | 'cancelled';
  lines: OrderLine[];
  total: number;
  address: Address;
};

const CART_KEY = 'stickerexpress.cart.v1';

type StoreValue = {
  ready: boolean;
  cart: CartLine[];
  cartTotal: number;
  cartCount: number;
  addLine: (line: Omit<CartLine, 'id'>) => void;
  removeLine: (id: string) => void;
  /** Sends the cart to the server, which prices it. Throws an Error with a message for the user. */
  placeOrder: (address: Address) => Promise<Order>;
  orders: Order[];
  ordersLoading: boolean;
  refreshOrders: () => Promise<void>;
  reorder: (orderId: string) => void;
};

const StoreContext = createContext<StoreValue | null>(null);

function newId(): string {
  return `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [cart, setCart] = useState<CartLine[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const { user, ready: authReady } = useAuth();
  const signedIn = !!user;

  const refreshOrders = useCallback(async () => {
    if (!signedIn) {
      setOrders([]);
      return;
    }
    setOrdersLoading(true);
    try {
      const { orders: items } = await api<{ orders: Order[] }>('/orders', { authed: true });
      setOrders(items);
    } catch {
      // Keep whatever we had if the server is unreachable.
    } finally {
      setOrdersLoading(false);
    }
  }, [signedIn]);

  // Orders belong to the account, so they are loaded from the server once signed in.
  useEffect(() => {
    if (authReady) refreshOrders();
  }, [authReady, refreshOrders]);

  // Cart stays on the device until it is placed.
  useEffect(() => {
    (async () => {
      try {
        const saved = await AsyncStorage.getItem(CART_KEY);
        if (saved) setCart(JSON.parse(saved));
      } catch {
        // Start empty.
      }
      setReady(true);
    })();
  }, []);

  useEffect(() => {
    if (!ready) return;
    AsyncStorage.setItem(CART_KEY, JSON.stringify(cart)).catch(() => {});
  }, [cart, ready]);

  const addLine = useCallback((line: Omit<CartLine, 'id'>) => {
    setCart((prev) => [...prev, { ...line, id: newId() }]);
  }, []);

  const removeLine = useCallback((id: string) => {
    setCart((prev) => prev.filter((l) => l.id !== id));
  }, []);

  const placeOrder = useCallback(
    async (address: Address): Promise<Order> => {
      const body = {
        address,
        lines: cart.map((l) => ({
          productSlug: l.productSlug,
          qty: l.qty,
          options: l.options,
          artworkName: l.artwork?.name,
        })),
      };
      const { order } = await api<{ order: Order }>('/orders', { method: 'POST', body, authed: true });
      setCart([]);
      setOrders((prev) => [order, ...prev.filter((o) => o.id !== order.id)]);
      return order;
    },
    [cart],
  );

  const reorder = useCallback(
    (orderId: string) => {
      const order = orders.find((o) => o.id === orderId);
      if (!order) return;
      setCart((prev) => [
        ...prev,
        ...order.lines.map((l) => ({
          id: newId(),
          productSlug: l.productSlug,
          productName: l.productName,
          summary: l.summary,
          qty: l.qty,
          lineTotal: l.lineTotal,
          options: l.options,
          // Artwork files are not stored yet, so a reorder needs the artwork chosen again.
        })),
      ]);
    },
    [orders],
  );

  const value = useMemo<StoreValue>(
    () => ({
      ready,
      cart,
      cartTotal: cart.reduce((sum, l) => sum + l.lineTotal, 0),
      cartCount: cart.length,
      addLine,
      removeLine,
      placeOrder,
      orders,
      ordersLoading,
      refreshOrders,
      reorder,
    }),
    [ready, cart, addLine, removeLine, placeOrder, orders, ordersLoading, refreshOrders, reorder],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreValue {
  const value = useContext(StoreContext);
  if (!value) throw new Error('useStore must be used inside StoreProvider');
  return value;
}
