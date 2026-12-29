import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { CartLine } from '../components/Layout';
import { CustomSelect } from '../components/CustomSelect';
import { ragPublicFetch } from '../lib/api';

const COUNTRY_OPTIONS = [
  { value: 'IN', label: 'India' },
  { value: 'AE', label: 'United Arab Emirates' },
  { value: 'US', label: 'United States' },
  { value: 'GB', label: 'United Kingdom' },
  { value: 'CA', label: 'Canada' },
  { value: 'AU', label: 'Australia' },
  { value: 'SG', label: 'Singapore' }
];

export function CheckoutPage() {
  const {
    config,
    productsById,
    cart,
    subtotal,
    coupon,
    setCoupon,
    region,
    setRegion,
    user,
    logoutUser,
    priceOf,
    toUSD,
    fmtINR,
    fmtUSD,
    placeLocalOrder
  } = useStore();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    email: user?.email || '',
    address1: '',
    address2: '',
    city: '',
    state: '',
    pin: '',
    country: region === 'intl' ? 'AE' : 'IN',
    gstin: ''
  });
  const appliedCode = typeof coupon === 'string' ? coupon : coupon?.code || '';
  const [payMethod, setPayMethod] = useState('online');
  const [couponInput, setCouponInput] = useState(appliedCode);
  const [couponMsg, setCouponMsg] = useState(null);
  const [couponLoading, setCouponLoading] = useState(false);
  const [verifiedDiscount, setVerifiedDiscount] = useState(0);
  const [verifiedCouponCode, setVerifiedCouponCode] = useState('');
  const [errors, setErrors] = useState({});
  const [coMsg, setCoMsg] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [savedAddresses, setSavedAddresses] = useState([]);
  const [selectedAddrId, setSelectedAddrId] = useState('');

  const applySavedAddress = (addr) => {
    if (!addr) return;
    setSelectedAddrId(addr.id);
    setForm((prev) => ({
      ...prev,
      name: addr.name || prev.name,
      phone: addr.mobile || prev.phone,
      address1: addr.address_line_1 || '',
      address2: addr.address_line_2 || '',
      city: addr.city || '',
      state: addr.state || '',
      pin: addr.pin_code || '',
      country: addr.country || 'IN',
    }));
    if (addr.country && addr.country !== 'IN') {
      setRegion('intl');
      if (payMethod === 'cod') setPayMethod('online');
    } else {
      setRegion('in');
    }
    setErrors({});
  };

  // Prefill empty contact fields when signed-in user loads + load saved addresses
  useEffect(() => {
    if (!user) return;
    setForm((prev) => ({
      ...prev,
      name: prev.name || user.name || '',
      phone: prev.phone || user.phone || '',
      email: prev.email || user.email || '',
    }));

    let active = true;
    let tok = '';
    try {
      tok = localStorage.getItem('rag-user-token') || '';
    } catch {
      tok = '';
    }
    if (!tok) return undefined;

    ragPublicFetch('/customer-auth/addresses', { headers: { Authorization: `Bearer ${tok}` } })
      .then((res) => {
        if (!active) return;
        const rows = Array.isArray(res?.data) ? res.data : [];
        setSavedAddresses(rows);
        const def = rows.find((a) => a.is_default) || rows[0];
        if (def) {
          setSelectedAddrId(def.id);
          setForm((prev) =>
            prev.address1
              ? prev
              : {
                  ...prev,
                  name: def.name || prev.name,
                  phone: def.mobile || prev.phone,
                  address1: def.address_line_1 || '',
                  address2: def.address_line_2 || '',
                  city: def.city || '',
                  state: def.state || '',
                  pin: def.pin_code || '',
                  country: def.country || 'IN',
                }
          );
        }
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [user]);

  // Server-authoritative coupon validation whenever applied coupon or basket changes
  useEffect(() => {
    if (!appliedCode || !cart.length) {
      setVerifiedDiscount(0);
      setVerifiedCouponCode('');
      return undefined;
    }
    let active = true;
    ragPublicFetch('/store-coupons/apply', {
      method: 'POST',
      body: JSON.stringify({
        code: appliedCode,
        items: cart.map((l) => ({ id: l.id, slug: l.id, size: l.size, qty: l.qty })),
      }),
    })
      .then((res) => {
        if (!active) return;
        const data = res?.data;
        setVerifiedDiscount(Number(data?.discount) || 0);
        setVerifiedCouponCode(data?.code || appliedCode);
        setCouponInput(data?.code || appliedCode);
        setCouponMsg({ ok: true, text: res?.message || `Coupon ${data?.code || appliedCode} applied.` });
      })
      .catch((err) => {
        if (!active) return;
        setVerifiedDiscount(0);
        setVerifiedCouponCode('');
        setCouponMsg({ ok: false, text: err?.message || `Coupon ${appliedCode} cannot be applied.` });
      });
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [appliedCode, JSON.stringify(cart)]);

  const curReg = form.country !== 'IN' ? 'intl' : 'in';

  const calc = () => {
    const st = subtotal;
    const disc = Math.max(0, Math.min(st, Number(verifiedDiscount) || 0));
    const after = st - disc;
    let ship = 0;
    let cod = 0;
    if (curReg === 'in') {
      ship = after >= config.india.freeAbove ? 0 : config.india.shipping;
      if (payMethod === 'cod') cod = config.india.codFee;
    } else {
      ship =
        toUSD(after) >= config.intl.freeAboveUSD
          ? 0
          : (config.intl.shippingUSD * (config.usdRate || 88)) / (config.intlMarkup || 1);
    }
    const total = after + ship + cod;
    const currency = curReg === 'in' ? 'INR' : 'USD';
    const amount =
      curReg === 'in'
        ? Math.round(total * 100)
        : Math.round(toUSD(after) * 100) + (ship ? config.intl.shippingUSD * 100 : 0);
    return { reg: curReg, st, disc, ship, cod, total, currency, amount, pay: payMethod };
  };

  let hasSession = false;
  try {
    hasSession = Boolean(user && localStorage.getItem('rag-user-token'));
  } catch {
    hasSession = false;
  }

  if (!cart.length) {
    return (
      <section className="wrap" style={{ padding: '48px 20px' }}>
        <div className="empty">
          <h1>Your basket is empty</h1>
          <p style={{ margin: '12px 0 20px' }}>Add something to your basket to check out.</p>
          <Link className="btn" to="/shop">
            Start shopping
          </Link>
        </div>
      </section>
    );
  }

  const t = calc();
  const fmtLocal = (v) => (t.reg === 'in' ? fmtINR(v) : fmtUSD(toUSD(v)));
  const grandText = t.reg === 'in' ? fmtINR(t.total) : fmtUSD(t.amount / 100);

  const onField = (k, v) => {
    setForm((prev) => ({ ...prev, [k]: v }));
    if (k === 'country') {
      if (v === 'IN') {
        setRegion('in');
      } else {
        setRegion('intl');
        if (payMethod === 'cod') setPayMethod('online');
      }
    }
    setErrors((prev) => ({ ...prev, [k]: false }));
  };

  const applyCoupon = async () => {
    const code = couponInput.trim().toUpperCase();
    if (!code) {
      setCouponMsg({ ok: false, text: 'Enter a coupon code.' });
      return;
    }
    setCouponLoading(true);
    setCouponMsg(null);
    try {
      const res = await ragPublicFetch('/store-coupons/apply', {
        method: 'POST',
        body: JSON.stringify({
          code,
          items: cart.map((l) => ({ id: l.id, slug: l.id, size: l.size, qty: l.qty })),
        }),
      });
      const data = res?.data;
      setCoupon({ ...data.coupon, code: data.code, discount: data.discount, eligibleSlugs: data.eligibleSlugs || [] });
      setVerifiedDiscount(Number(data?.discount) || 0);
      setVerifiedCouponCode(data?.code || code);
      setCouponInput(data?.code || code);
      setCouponMsg({ ok: true, text: res?.message || `Coupon ${data?.code || code} applied.` });
    } catch (err) {
      setVerifiedDiscount(0);
      setVerifiedCouponCode('');
      setCouponMsg({ ok: false, text: err?.message || 'That code is not valid for these products.' });
    } finally {
      setCouponLoading(false);
    }
  };

  const removeCoupon = () => {
    setCoupon(null);
    setCouponInput('');
    setVerifiedDiscount(0);
    setVerifiedCouponCode('');
    setCouponMsg(null);
  };

  const validate = () => {
    const nextErr = {};
    if (form.name.trim().length <= 1) nextErr.name = true;
    if (
      !/^[+\d][\d\s-]{6,15}$/.test(form.phone.trim()) ||
      (curReg === 'in' && !/^(\+?91)?[6-9]\d{9}$/.test(form.phone.replace(/[\s-]/g, '')))
    ) {
      nextErr.phone = true;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) nextErr.email = true;
    if (form.address1.trim().length <= 4) nextErr.address1 = true;
    if (form.city.trim().length <= 1) nextErr.city = true;
    if (form.state.trim().length <= 1) nextErr.state = true;
    if (curReg === 'in' ? !/^\d{6}$/.test(form.pin.trim()) : form.pin.trim().length <= 2) {
      nextErr.pin = true;
    }
    setErrors(nextErr);
    return Object.keys(nextErr).length === 0;
  };

  const finishOrder = (method, serverOrder, payment = null) => {
    const id = serverOrder?.receipt_id || serverOrder?.id || 'RAG-' + Date.now().toString().slice(-7);
    const order = {
      id,
      date: new Date().toISOString(),
      method,
      payment,
      customer: { ...form },
      items:
        Array.isArray(serverOrder?.items) && serverOrder.items.length > 0
          ? serverOrder.items
          : cart.map((l) => ({
              id: l.id,
              name: productsById[l.id]?.name || l.id,
              size: l.size,
              flavour: l.flavour,
              qty: l.qty,
              price: priceOf(l)
            })),
      totals: serverOrder?.totals || {
        subtotal: t.st,
        discount: t.disc,
        shipping: t.ship,
        cod: t.cod,
        total: t.total,
        currency: t.currency,
        amount: t.amount
      },
      coupon: verifiedCouponCode || appliedCode || null
    };
    placeLocalOrder(order);
    navigate('/order-confirmed');
  };

  const getAuthHeaders = () => {
    try {
      const tok = localStorage.getItem('rag-user-token');
      return tok ? { Authorization: `Bearer ${tok}` } : {};
    } catch {
      return {};
    }
  };

  const loadRazorpay = () =>
    new Promise((resolve, reject) => {
      if (window.Razorpay) return resolve();
      const s = document.createElement('script');
      s.src = 'https://checkout.razorpay.com/v1/checkout.js';
      s.onload = resolve;
      s.onerror = () => reject(new Error('Could not load Razorpay Checkout. Check your internet connection.'));
      document.head.appendChild(s);
    });

  // Load square RAG monogram as Base64 Data URI so it displays inside Razorpay's iframe on both localhost and production HTTPS
  const getCheckoutLogo = async () => {
    try {
      const res = await fetch('/assets/apple-touch-icon.png');
      if (!res.ok) throw new Error('logo fetch failed');
      const blob = await res.blob();
      return await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(String(reader.result || ''));
        reader.onerror = reject;
        reader.readAsDataURL(blob);
      });
    } catch {
      return `${window.location.origin}/assets/apple-touch-icon.png`;
    }
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setCoMsg(null);
    if (!validate()) {
      setCoMsg({ ok: false, text: 'Please check the highlighted fields.' });
      return;
    }

    const payload = {
      items: cart.map((l) => ({ id: l.id, slug: l.id, size: l.size, flavour: l.flavour, qty: l.qty })),
      customer: { ...form },
      coupon: verifiedCouponCode || appliedCode || undefined,
    };

    if (payMethod === 'cod') {
      try {
        setSubmitting(true);
        const res = await ragPublicFetch('/storefront-checkout/cod-order', {
          method: 'POST',
          headers: getAuthHeaders(),
          body: JSON.stringify(payload),
          timeoutMs: 15000,
        });
        if (!res?.data?.order) throw new Error(res?.message || 'Could not place COD order.');
        finishOrder('cod', res.data.order);
      } catch (err) {
        if (err?.status === 401) {
          logoutUser();
          navigate('/login?next=/checkout', { replace: true });
          return;
        }
        setCoMsg({ ok: false, text: err?.message || 'Could not place COD order. Please try again.' });
        setSubmitting(false);
      }
      return;
    }

    try {
      setSubmitting(true);
      const res = await ragPublicFetch('/storefront-checkout/create-order', {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(payload),
        timeoutMs: 15000,
      });
      const o = res?.data;
      if (!o?.razorpay_order_id || !o?.key_id) {
        throw new Error(res?.message || 'Could not initialize Razorpay order.');
      }

      const [, checkoutLogo] = await Promise.all([loadRazorpay(), getCheckoutLogo()]);
      if (!window.Razorpay) {
        throw new Error('Razorpay Checkout failed to initialize.');
      }

      const rz = new window.Razorpay({
        key: o.key_id,
        amount: o.amount,
        currency: o.currency,
        order_id: o.razorpay_order_id,
        name: config.legal || 'RAG Strength & Nutrition',
        description: `Order ${o.receipt_id}`,
        image: checkoutLogo,
        prefill: { name: form.name, email: form.email, contact: form.phone },
        theme: { color: '#682010' },
        handler: async (resp) => {
          try {
            const vr = await ragPublicFetch('/storefront-checkout/verify-payment', {
              method: 'POST',
              body: JSON.stringify({
                razorpay_order_id: resp.razorpay_order_id,
                razorpay_payment_id: resp.razorpay_payment_id,
                razorpay_signature: resp.razorpay_signature,
              }),
              timeoutMs: 15000,
            });
            if (vr?.data?.verified) {
              finishOrder('razorpay', { ...o, ...(vr.data.order || {}) }, resp);
            } else {
              setCoMsg({
                ok: false,
                text: `We could not verify your payment. Please share Payment ID: ${resp.razorpay_payment_id} with support.`
              });
              setSubmitting(false);
            }
          } catch (verifyErr) {
            setCoMsg({
              ok: false,
              text: `${verifyErr?.message || 'Payment verification failed.'} Payment ID: ${resp.razorpay_payment_id}`
            });
            setSubmitting(false);
          }
        },
        modal: {
          ondismiss: () => setSubmitting(false),
        },
      });

      rz.on('payment.failed', (failResp) => {
        const desc = failResp?.error?.description || 'Payment failed or was cancelled.';
        setCoMsg({ ok: false, text: desc });
        setSubmitting(false);
      });

      rz.open();
    } catch (err) {
      if (err?.status === 401) {
        logoutUser();
        navigate('/login?next=/checkout', { replace: true });
        return;
      }
      setCoMsg({ ok: false, text: err?.message || 'Could not start online payment. Please try again or choose Cash on Delivery.' });
      setSubmitting(false);
    }
  };

  return (
    <>
      <nav className="crumbs wrap" aria-label="Breadcrumb">
        <ol>
          <li>
            <Link to="/">Home</Link>
          </li>
          <li>
            <Link to="/cart">Basket</Link>
          </li>
          <li aria-current="page">Checkout</li>
        </ol>
      </nav>

      <section className="wrap">
        <h1 style={{ marginBottom: 24 }}>Secure checkout</h1>
        {!hasSession && (
          <div className="alert info" style={{ marginBottom: 18 }}>
            Checking out as a guest — no account required.{' '}
            <Link className="link" to="/login?next=/checkout">
              Sign in
            </Link>{' '}
            to use saved addresses and track orders in your account.
          </div>
        )}
        <form className="co" onSubmit={onSubmit} noValidate>
          <div>
            <fieldset className="fs">
              <legend>Delivery details</legend>
              {savedAddresses.length > 0 && (
                <div className="co-saved-addrs">
                  <span className="co-saved-lbl">Saved addresses</span>
                  <div className="co-saved-list">
                    {savedAddresses.map((addr) => (
                      <button
                        key={addr.id}
                        type="button"
                        className={`chip${selectedAddrId === addr.id ? ' on' : ''}`}
                        onClick={() => applySavedAddress(addr)}
                      >
                        {addr.label || 'Home'} · {addr.city}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              <div className="fgrid">
                <div className={`field${errors.name ? ' bad' : ''}`}>
                  <label htmlFor="f-name">Full name *</label>
                  <input
                    id="f-name"
                    value={form.name}
                    onChange={(e) => onField('name', e.target.value)}
                  />
                  <span className="e">Please enter your full name.</span>
                </div>
                <div className={`field${errors.phone ? ' bad' : ''}`}>
                  <label htmlFor="f-phone">Phone *</label>
                  <input
                    id="f-phone"
                    type="tel"
                    placeholder={curReg === 'in' ? '9876543210' : '+1 555 000 0000'}
                    value={form.phone}
                    onChange={(e) => onField('phone', e.target.value)}
                  />
                  <span className="e">Please enter a valid phone number.</span>
                </div>
                <div className={`field full${errors.email ? ' bad' : ''}`}>
                  <label htmlFor="f-email">Email *</label>
                  <input
                    id="f-email"
                    type="email"
                    value={form.email}
                    onChange={(e) => onField('email', e.target.value)}
                  />
                  <span className="e">Please enter a valid email address.</span>
                </div>
                <div className={`field full${errors.address1 ? ' bad' : ''}`}>
                  <label htmlFor="f-a1">Address line 1 *</label>
                  <input
                    id="f-a1"
                    value={form.address1}
                    onChange={(e) => onField('address1', e.target.value)}
                  />
                  <span className="e">Please enter your address.</span>
                </div>
                <div className="field full">
                  <label htmlFor="f-a2">Address line 2 (optional)</label>
                  <input
                    id="f-a2"
                    value={form.address2}
                    onChange={(e) => onField('address2', e.target.value)}
                  />
                </div>
                <div className={`field${errors.city ? ' bad' : ''}`}>
                  <label htmlFor="f-city">City *</label>
                  <input
                    id="f-city"
                    value={form.city}
                    onChange={(e) => onField('city', e.target.value)}
                  />
                  <span className="e">Required.</span>
                </div>
                <div className={`field${errors.state ? ' bad' : ''}`}>
                  <label htmlFor="f-state">State / Province *</label>
                  <input
                    id="f-state"
                    value={form.state}
                    onChange={(e) => onField('state', e.target.value)}
                  />
                  <span className="e">Required.</span>
                </div>
                <div className={`field${errors.pin ? ' bad' : ''}`}>
                  <label htmlFor="f-pin">{curReg === 'in' ? 'PIN code *' : 'Postal code *'}</label>
                  <input
                    id="f-pin"
                    value={form.pin}
                    onChange={(e) => onField('pin', e.target.value)}
                  />
                  <span className="e">Enter a valid code.</span>
                </div>
                <div className="field">
                  <label htmlFor="f-country">Country *</label>
                  <CustomSelect
                    id="f-country"
                    name="country"
                    options={COUNTRY_OPTIONS}
                    value={form.country}
                    onChange={(v) => onField('country', v)}
                    searchable
                    searchPlaceholder="Search country…"
                  />
                </div>
              </div>
            </fieldset>

            <fieldset className="fs">
              <legend>Payment method</legend>
              <div className="paym">
                <label>
                  <input
                    type="radio"
                    name="pay"
                    value="online"
                    checked={payMethod === 'online'}
                    onChange={() => setPayMethod('online')}
                  />
                  <span>
                    <b>Pay online (Razorpay)</b>
                    <small>UPI, cards, net banking &amp; wallets</small>
                  </span>
                </label>
                {curReg === 'in' && config.india.codEnabled && (
                  <label>
                    <input
                      type="radio"
                      name="pay"
                      value="cod"
                      checked={payMethod === 'cod'}
                      onChange={() => setPayMethod('cod')}
                    />
                    <span>
                      <b>Cash on delivery</b>
                      <small>₹{config.india.codFee} COD handling fee</small>
                    </span>
                  </label>
                )}
              </div>
            </fieldset>

            {coMsg && <div className={`alert ${coMsg.ok ? 'ok' : 'err'}`}>{coMsg.text}</div>}

            <button
              className="btn block"
              type="submit"
              disabled={submitting}
              style={{ marginTop: 8 }}
            >
              {submitting
                ? 'Connecting to Razorpay…'
                : `${payMethod === 'cod' ? 'Place COD order' : 'Pay'} · ${grandText}`}
            </button>
          </div>

          <aside className="sum">
            <h2 style={{ fontSize: 20, marginBottom: 12 }}>Order summary</h2>
            {cart.map((line, i) => (
              <CartLine
                key={`${line.id}-${line.size}-${line.flavour}`}
                line={line}
                index={i}
                editable={false}
                formatOverride={fmtLocal}
              />
            ))}

            <div className="coupon" style={{ marginTop: 16 }}>
              <input
                type="text"
                placeholder="Enter coupon code"
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    applyCoupon();
                  }
                }}
              />
              <button className="btn ghost sm" type="button" disabled={couponLoading} onClick={applyCoupon}>
                {couponLoading ? '…' : 'Apply'}
              </button>
            </div>
            {(verifiedCouponCode || appliedCode) && (
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 12.5, marginTop: 6 }}>
                <span style={{ color: '#067647', fontWeight: 600 }}>Code: {verifiedCouponCode || appliedCode}</span>
                <button
                  type="button"
                  onClick={removeCoupon}
                  style={{ background: 'none', border: 'none', color: '#B42318', fontSize: 12, fontWeight: 600, cursor: 'pointer', padding: 0 }}
                >
                  Remove
                </button>
              </div>
            )}
            {couponMsg && (
              <div className={`alert ${couponMsg.ok ? 'ok' : 'err'}`}>{couponMsg.text}</div>
            )}

            <div className="totals" style={{ marginTop: 16 }}>
              <div>
                <span>Subtotal</span>
                <span>{fmtLocal(t.st)}</span>
              </div>
              {t.disc > 0 && (
                <div style={{ color: '#067647' }}>
                  <span>Discount ({verifiedCouponCode || appliedCode})</span>
                  <span>−{fmtLocal(t.disc)}</span>
                </div>
              )}
              <div>
                <span>Shipping</span>
                <span>
                  {t.ship
                    ? t.reg === 'in'
                      ? fmtINR(t.ship)
                      : fmtUSD(config.intl.shippingUSD)
                    : 'Free'}
                </span>
              </div>
              {t.cod > 0 && (
                <div>
                  <span>COD fee</span>
                  <span>{fmtINR(t.cod)}</span>
                </div>
              )}
              <div className="grand">
                <span>Total</span>
                <span>{grandText}</span>
              </div>
              <div className="note">
                <span>
                  {t.reg === 'in'
                    ? 'Inclusive of GST'
                    : 'Customs duties, if any, are paid on delivery'}
                </span>
              </div>
            </div>
          </aside>
        </form>
      </section>
    </>
  );
}
