import React, { createContext, useContext, useState, useEffect, useCallback, useMemo, useRef } from 'react';
import productsData from '../data/products.json';
import { RAG_CONFIG } from '../data/config';

const StoreContext = createContext(null);

function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw == null ? fallback : JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function writeStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage errors
  }
}

export function StoreProvider({ children }) {
  const products = productsData;
  const productsById = useMemo(() => {
    const map = {};
    products.forEach((p) => {
      map[p.id] = p;
    });
    return map;
  }, [products]);

  const [region, setRegionState] = useState(() => readStorage('rag-region', 'in'));
  const [cart, setCart] = useState(() => {
    const saved = readStorage('rag-basket', []);
    if (!Array.isArray(saved)) return [];
    return saved.filter((l) => productsById[l.id]);
  });
  const [coupon, setCouponState] = useState(() => readStorage('rag-coupon', null));
  const [lastOrder, setLastOrderState] = useState(() => readStorage('rag-last-order', null));
  const [activeDrawer, setActiveDrawer] = useState(null); // 'menu' | 'cart' | null
  const [toast, setToast] = useState(null);
  const toastTimer = useRef(null);

  useEffect(() => {
    writeStorage('rag-basket', cart);
  }, [cart]);

  useEffect(() => {
    writeStorage('rag-region', region);
  }, [region]);

  useEffect(() => {
    writeStorage('rag-coupon', coupon);
  }, [coupon]);

  useEffect(() => {
    if (lastOrder) writeStorage('rag-last-order', lastOrder);
  }, [lastOrder]);

  useEffect(() => {
    document.body.style.overflow = activeDrawer ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [activeDrawer]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') setActiveDrawer(null);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  const showToast = useCallback((message, link = null) => {
    setToast({ message, link });
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 3200);
  }, []);

  const toUSD = useCallback((inr) => {
    return Math.round((inr / (RAG_CONFIG.usdRate || 88)) * (RAG_CONFIG.intlMarkup || 1) * 100) / 100;
  }, []);

  const fmtINR = useCallback((v) => '₹' + Math.round(v).toLocaleString('en-IN'), []);
  const fmtUSD = useCallback((v) => '$' + Number(v).toFixed(2), []);
  const fmt = useCallback(
    (inr, reg) => ((reg || region) === 'in' ? fmtINR(inr) : fmtUSD(toUSD(inr))),
    [region, fmtINR, fmtUSD, toUSD]
  );

  const priceOf = useCallback(
    (line) => {
      const p = productsById[line.id];
      if (!p) return 0;
      const s = p.sizes.find((x) => x.label === line.size) || p.sizes[0];
      return s.price;
    },
    [productsById]
  );

  const lineImg = useCallback(
    (line) => {
      const p = productsById[line.id];
      if (!p) return '';
      return (line.flavour && p.fimg && p.fimg[line.flavour]) || p.img;
    },
    [productsById]
  );

  const subtotal = useMemo(() => cart.reduce((sum, l) => sum + priceOf(l) * l.qty, 0), [cart, priceOf]);
  const itemCount = useMemo(() => cart.reduce((sum, l) => sum + l.qty, 0), [cart]);

  const addToCart = useCallback(
    (id, size = null, flavour = null, qty = 1, silent = false) => {
      const p = productsById[id];
      if (!p) return;
      const resolvedSize = size || p.sizes[0].label;
      const resolvedFlavour = flavour != null ? flavour : p.flavours[0] || '';
      const addQty = Math.max(1, Math.min(20, Number(qty) || 1));

      setCart((prev) => {
        const idx = prev.findIndex(
          (x) => x.id === id && x.size === resolvedSize && x.flavour === resolvedFlavour
        );
        if (idx > -1) {
          const next = [...prev];
          next[idx] = { ...next[idx], qty: Math.min(20, next[idx].qty + addQty) };
          return next;
        }
        return [...prev, { id, size: resolvedSize, flavour: resolvedFlavour, qty: addQty }];
      });

      if (!silent) {
        showToast(`Added ${p.name} to basket`, { label: 'View basket', to: '/cart' });
      }
    },
    [productsById, showToast]
  );

  const addStack = useCallback(
    (ids) => {
      ids.forEach((id) => addToCart(id, null, null, 1, true));
      showToast('Stack added to basket', { label: 'View basket', to: '/cart' });
    },
    [addToCart, showToast]
  );

  const setLineQty = useCallback((index, qty) => {
    setCart((prev) => {
      if (qty <= 0) return prev.filter((_, i) => i !== index);
      return prev.map((item, i) => (i === index ? { ...item, qty: Math.min(20, qty) } : item));
    });
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
    setCouponState(null);
  }, []);

  const setRegion = useCallback((r) => {
    setRegionState(r === 'intl' ? 'intl' : 'in');
  }, []);

  const placeLocalOrder = useCallback(
    (order) => {
      setLastOrderState(order);
      writeStorage('rag-last-order', order);
      clearCart();
    },
    [clearCart]
  );

  const value = {
    config: RAG_CONFIG,
    products,
    productsById,
    region,
    setRegion,
    cart,
    subtotal,
    itemCount,
    coupon,
    setCoupon: setCouponState,
    lastOrder,
    placeLocalOrder,
    addToCart,
    addStack,
    setLineQty,
    clearCart,
    priceOf,
    lineImg,
    toUSD,
    fmtINR,
    fmtUSD,
    fmt,
    activeDrawer,
    openDrawer: (name) => setActiveDrawer(name),
    closeDrawer: () => setActiveDrawer(null),
    toast,
    showToast
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
