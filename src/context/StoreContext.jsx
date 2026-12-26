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
  const [user, setUserState] = useState(() => readStorage('rag-user', null));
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

  const registerUser = useCallback(
    ({ name, phone, email, password }) => {
      const normalizedEmail = String(email || '').trim().toLowerCase();
      const users = readStorage('rag-users', []);
      if (users.some((u) => u.email === normalizedEmail)) {
        return { ok: false, error: 'An account with this email already exists. Please sign in.' };
      }
      const nextUser = {
        name: String(name || '').trim(),
        phone: String(phone || '').trim(),
        email: normalizedEmail,
        password: String(password || ''),
        joinedAt: new Date().toISOString()
      };
      writeStorage('rag-users', [...users, nextUser]);
      const session = { name: nextUser.name, phone: nextUser.phone, email: nextUser.email, joinedAt: nextUser.joinedAt };
      setUserState(session);
      writeStorage('rag-user', session);
      showToast(`Welcome to RAG, ${session.name.split(' ')[0]}!`);
      return { ok: true };
    },
    [showToast]
  );

  const loginUser = useCallback(
    ({ identifier, password }) => {
      const id = String(identifier || '').trim().toLowerCase();
      const users = readStorage('rag-users', []);
      const found = users.find(
        (u) => u.email === id || u.phone.replace(/\D/g, '') === id.replace(/\D/g, '')
      );
      if (!found) {
        return { ok: false, error: 'Account not found. Please create an account first.' };
      }
      if (found.password !== String(password || '')) {
        return { ok: false, error: 'Incorrect password. Please try again.' };
      }
      const session = { name: found.name, phone: found.phone, email: found.email, joinedAt: found.joinedAt };
      setUserState(session);
      writeStorage('rag-user', session);
      showToast(`Welcome back, ${session.name.split(' ')[0]}!`);
      return { ok: true };
    },
    [showToast]
  );

  const logoutUser = useCallback(() => {
    setUserState(null);
    try {
      localStorage.removeItem('rag-user');
    } catch {
      // ignore
    }
    showToast('Signed out successfully');
  }, [showToast]);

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
    user,
    registerUser,
    loginUser,
    logoutUser,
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
