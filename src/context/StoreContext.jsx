import React, { createContext, useContext, useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { RAG_CONFIG } from '../data/config';
import { ragPublicFetch } from '../lib/api';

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

function normalizeProduct(p) {
  if (!p) return null;
  const slug = String(p.slug || p.id || '').trim().toLowerCase();
  if (!slug) return null;
  const sizes = Array.isArray(p.sizes) && p.sizes.length > 0
    ? p.sizes.map((s) => ({
        label: String(s.label || 'Standard').trim(),
        price: Number(s.price) || 0,
        mrp: Number(s.mrp) || 0,
        stock: s.stock != null ? Number(s.stock) : 50,
        sku: String(s.sku || '').trim(),
      }))
    : [{ label: 'Standard', price: 0, mrp: 0, stock: 0, sku: '' }];

  return {
    ...p,
    id: slug,
    slug,
    url: p.url || `/${slug}`,
    name: String(p.name || slug).trim(),
    img: String(p.img || '').trim(),
    gallery: Array.isArray(p.gallery) ? p.gallery : [],
    sizes,
    flavours: Array.isArray(p.flavours) ? p.flavours : [],
    fimg: p.fimg && typeof p.fimg === 'object' ? p.fimg : {},
    tags: Array.isArray(p.tags) ? p.tags : [],
    cat: String(p.cat || 'Protein').trim(),
    sub: String(p.sub || '').trim(),
    form: String(p.form || 'Powder').trim(),
    short: String(p.short || '').trim(),
    facts: Array.isArray(p.facts) ? p.facts : [],
    keywords: String(p.keywords || `${p.name || ''} ${p.cat || ''} ${p.sub || ''} ${p.short || ''}`).toLowerCase(),
    accordions: Array.isArray(p.accordions) ? p.accordions : [],
    related: Array.isArray(p.related) ? p.related : [],
    crumbs: Array.isArray(p.crumbs) && p.crumbs.length > 0
      ? p.crumbs
      : [
          { label: 'Home', to: '/' },
          { label: p.cat || 'Shop', to: '/shop' },
          { label: p.name || slug },
        ],
  };
}

export function StoreProvider({ children }) {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [catalogLoading, setCatalogLoading] = useState(true);
  const [catalogSource, setCatalogSource] = useState('loading');

  const loadCatalog = useCallback(async () => {
    setCatalogLoading(true);
    try {
      const [prodRes, catRes] = await Promise.allSettled([
        ragPublicFetch('/new-products', { timeoutMs: 8000 }),
        ragPublicFetch('/new-categories', { timeoutMs: 8000 }),
      ]);

      if (prodRes.status === 'fulfilled' && Array.isArray(prodRes.value?.data)) {
        const normalized = prodRes.value.data.map(normalizeProduct).filter(Boolean);
        setProducts(normalized);
        setCatalogSource('live');
      } else {
        setProducts([]);
        setCatalogSource('error');
      }
      if (catRes.status === 'fulfilled' && Array.isArray(catRes.value?.data)) {
        setCategories(catRes.value.data);
      } else {
        setCategories([]);
      }
    } catch {
      setProducts([]);
      setCategories([]);
      setCatalogSource('error');
    } finally {
      setCatalogLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCatalog();
  }, [loadCatalog]);

  const productsById = useMemo(() => {
    const map = {};
    products.forEach((p) => {
      map[p.id] = p;
      if (p.slug) map[p.slug] = p;
    });
    return map;
  }, [products]);

  const categoriesBySlug = useMemo(() => {
    const map = {};
    categories.forEach((c) => {
      if (c.slug) map[c.slug.toLowerCase()] = c;
      if (c.url) {
        const urlSlug = String(c.url).replace(/^\/+|\/+$/g, '').toLowerCase();
        if (urlSlug) map[urlSlug] = c;
      }
    });
    return map;
  }, [categories]);

  const [region, setRegionState] = useState(() => readStorage('rag-region', 'in'));
  const [cart, setCart] = useState(() => {
    const saved = readStorage('rag-basket', []);
    return Array.isArray(saved) ? saved : [];
  });
  const [coupon, setCouponState] = useState(() => readStorage('rag-coupon', null));
  const [lastOrder, setLastOrderState] = useState(() => readStorage('rag-last-order', null));
  const [user, setUserState] = useState(() => readStorage('rag-user', null));
  const [activeDrawer, setActiveDrawer] = useState(null); // 'menu' | 'cart' | null
  const [toast, setToast] = useState(null);
  const toastTimer = useRef(null);

  // Drop cart lines whose products were removed/deactivated once live catalog finishes loading (never wipe cart during server outage)
  useEffect(() => {
    if (catalogLoading || catalogSource !== 'live') return;
    setCart((prev) => {
      const filtered = prev.filter((l) => productsById[l.id]);
      return filtered.length === prev.length ? prev : filtered;
    });
  }, [catalogLoading, catalogSource, productsById]);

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
    async ({ name, phone, email, password }) => {
      try {
        const res = await ragPublicFetch('/customer-auth/register', {
          method: 'POST',
          body: JSON.stringify({ name, phone, email, password }),
        });
        const session = res?.data?.user;
        const token = res?.data?.token;
        if (!session) {
          return { ok: false, error: 'Account created, but response was incomplete. Please sign in.' };
        }
        setUserState(session);
        writeStorage('rag-user', session);
        if (token) {
          try {
            localStorage.setItem('rag-user-token', token);
            localStorage.removeItem('rag-users'); // drop legacy plaintext local demo cache
          } catch {
            // ignore storage errors
          }
        }
        const firstName = String(session.name || 'Member').split(' ')[0];
        showToast(`Welcome to RAG, ${firstName}!`);
        return { ok: true, user: session };
      } catch (err) {
        return { ok: false, error: err?.message || 'Unable to create account right now. Please try again.' };
      }
    },
    [showToast]
  );

  const loginUser = useCallback(
    async ({ identifier, email, password }) => {
      try {
        const normalizedEmail = String(email || identifier || '').trim().toLowerCase();
        const res = await ragPublicFetch('/customer-auth/login', {
          method: 'POST',
          body: JSON.stringify({ email: normalizedEmail, password }),
        });
        const session = res?.data?.user;
        const token = res?.data?.token;
        if (!session) {
          return { ok: false, error: 'Sign in failed. Please try again.' };
        }
        setUserState(session);
        writeStorage('rag-user', session);
        if (token) {
          try {
            localStorage.setItem('rag-user-token', token);
            localStorage.removeItem('rag-users'); // drop legacy plaintext local demo cache
          } catch {
            // ignore storage errors
          }
        }
        const firstName = String(session.name || 'Member').split(' ')[0];
        showToast(`Welcome back, ${firstName}!`);
        return { ok: true, user: session };
      } catch (err) {
        return { ok: false, error: err?.message || 'Incorrect email or password.' };
      }
    },
    [showToast]
  );

  const logoutUser = useCallback(() => {
    setUserState(null);
    try {
      localStorage.removeItem('rag-user');
      localStorage.removeItem('rag-user-token');
      localStorage.removeItem('rag-users');
    } catch {
      // ignore
    }
    showToast('Signed out successfully');
  }, [showToast]);

  const updateUserSession = useCallback((nextUser) => {
    if (!nextUser) return;
    setUserState((prev) => {
      const merged = { ...(prev || {}), ...nextUser };
      writeStorage('rag-user', merged);
      return merged;
    });
  }, []);

  const requestPasswordReset = useCallback(async (identifier) => {
    try {
      const normalizedEmail = String(identifier || '').trim().toLowerCase();
      const res = await ragPublicFetch('/customer-auth/forgot-password', {
        method: 'POST',
        body: JSON.stringify({ email: normalizedEmail }),
      });
      return {
        ok: true,
        message: res?.message || 'If an account exists for that email address, a 6-digit reset code has been sent.',
        data: res?.data || {},
      };
    } catch (err) {
      return { ok: false, error: err?.message || 'Unable to send reset code right now. Please try again.' };
    }
  }, []);

  const resetCustomerPassword = useCallback(async ({ challengeId, otp, newPassword }) => {
    try {
      const res = await ragPublicFetch('/customer-auth/reset-password', {
        method: 'POST',
        body: JSON.stringify({
          challengeId,
          otp: String(otp || '').trim(),
          newPassword: String(newPassword || ''),
        }),
      });
      return {
        ok: true,
        message: res?.message || 'Password updated successfully. Please sign in.',
      };
    } catch (err) {
      return { ok: false, error: err?.message || 'Unable to reset password. Please check the code and try again.' };
    }
  }, []);

  const value = {
    config: RAG_CONFIG,
    products,
    productsById,
    categories,
    categoriesBySlug,
    catalogLoading,
    catalogSource,
    reloadCatalog: loadCatalog,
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
    updateUserSession,
    requestPasswordReset,
    resetCustomerPassword,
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
