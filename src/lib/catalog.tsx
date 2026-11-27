import { createContext, type ReactNode, useCallback, useContext, useEffect, useMemo, useState } from 'react';

import { PRODUCTS, type Product } from '@/data/catalog';
import { api } from '@/lib/api';

type CatalogValue = {
  products: Product[];
  /** True when the list came from the server. False means the built-in fallback is showing. */
  live: boolean;
  loading: boolean;
  refresh: () => void;
};

const CatalogContext = createContext<CatalogValue | null>(null);

export function CatalogProvider({ children }: { children: ReactNode }) {
  const [products, setProducts] = useState<Product[]>(PRODUCTS);
  const [live, setLive] = useState(false);
  const [loading, setLoading] = useState(true);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    api<{ products: Product[] }>('/products')
      .then(({ products: items }) => {
        if (cancelled) return;
        if (items.length > 0) {
          setProducts(items);
          setLive(true);
        }
      })
      .catch(() => {
        // Server unreachable: keep the built-in list so the app still works.
        if (!cancelled) setLive(false);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [tick]);

  const refresh = useCallback(() => setTick((t) => t + 1), []);

  const value = useMemo(() => ({ products, live, loading, refresh }), [products, live, loading, refresh]);
  return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>;
}

export function useCatalog(): CatalogValue {
  const value = useContext(CatalogContext);
  if (!value) throw new Error('useCatalog must be used inside CatalogProvider');
  return value;
}
