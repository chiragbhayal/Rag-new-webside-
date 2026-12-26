import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { CartLine } from '../components/Layout';
import { CustomSelect } from '../components/CustomSelect';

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
    priceOf,
    toUSD,
    fmtINR,
    fmtUSD,
    placeLocalOrder
  } = useStore();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    phone: '',
    email: '',
    address1: '',
    address2: '',
    city: '',
    state: '',
    pin: '',
    country: region === 'intl' ? 'AE' : 'IN',
    gstin: ''
  });
  const [payMethod, setPayMethod] = useState('online');
  const [couponInput, setCouponInput] = useState(coupon || '');
  const [couponMsg, setCouponMsg] = useState(null);
  const [errors, setErrors] = useState({});
  const [coMsg, setCoMsg] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const curReg = form.country !== 'IN' ? 'intl' : 'in';

  const calc = () => {
    const st = subtotal;
    let disc = 0;
    const cp = coupon && config.coupons[coupon];
    if (cp && st >= cp.min) {
      disc = cp.type === 'pct' ? Math.round((st * cp.value) / 100) : cp.value;
    }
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

  const applyCoupon = () => {
    const code = couponInput.trim().toUpperCase();
    const cp = config.coupons[code];
    if (!cp) {
      setCouponMsg({ ok: false, text: 'That code is not valid.' });
      return;
    }
    if (subtotal < cp.min) {
      setCouponMsg({
        ok: false,
        text: `This code needs a minimum order of ${fmtINR(cp.min)}.`
      });
      return;
    }
    setCoupon(code);
    setCouponMsg({ ok: true, text: `${cp.label} applied.` });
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

  const finishOrder = (method, payment = null) => {
    const id = 'RAG-' + Date.now().toString().slice(-7);
    const order = {
      id,
      date: new Date().toISOString(),
      method,
      payment,
      customer: { ...form },
      items: cart.map((l) => ({
        id: l.id,
        name: productsById[l.id]?.name || l.id,
        size: l.size,
        flavour: l.flavour,
        qty: l.qty,
        price: priceOf(l)
      })),
      totals: {
        subtotal: t.st,
        discount: t.disc,
        shipping: t.ship,
        cod: t.cod,
        total: t.total,
        currency: t.currency,
        amount: t.amount
      },
      coupon
    };
    placeLocalOrder(order);
    navigate('/order-confirmed');
  };

  const loadRazorpay = () =>
    new Promise((resolve, reject) => {
      if (window.Razorpay) return resolve();
      const s = document.createElement('script');
      s.src = 'https://checkout.razorpay.com/v1/checkout.js';
      s.onload = resolve;
      s.onerror = reject;
      document.head.appendChild(s);
    });

  const onSubmit = async (e) => {
    e.preventDefault();
    setCoMsg(null);
    if (!validate()) {
      setCoMsg({ ok: false, text: 'Please check the highlighted fields.' });
      return;
    }
    if (payMethod === 'cod') {
      finishOrder('cod');
      return;
    }
    if (!config.razorpayKeyId || /X{6}/.test(config.razorpayKeyId)) {
      setShowModal(true);
      return;
    }
    try {
      setSubmitting(true);
      const res = await fetch(`${config.apiBase}/create-order`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items: cart, country: form.country, coupon, pay: 'online' })
      });
      if (!res.ok) throw new Error('order');
      const o = await res.json();
      await loadRazorpay();
      const rz = new window.Razorpay({
        key: config.razorpayKeyId,
        amount: o.amount,
        currency: o.currency,
        order_id: o.id,
        name: 'RAG',
        description: 'Order on ragnutrition.com',
        prefill: { name: form.name, email: form.email, contact: form.phone },
        theme: { color: '#682010' },
        handler: async (resp) => {
          const vr = await fetch(`${config.apiBase}/verify-payment`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ customer: form, items: cart, ...resp })
          });
          const v = await vr.json();
          if (v.verified) finishOrder('razorpay', resp);
          else {
            setCoMsg({
              ok: false,
              text: `We could not verify your payment. Payment ID: ${resp.razorpay_payment_id}`
            });
          }
        },
        modal: { ondismiss: () => setSubmitting(false) }
      });
      rz.open();
    } catch {
      setSubmitting(false);
      setShowModal(true);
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
        <form className="co" onSubmit={onSubmit} noValidate>
          <div>
            <fieldset className="fs">
              <legend>Delivery details</legend>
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
                placeholder="Coupon code (WELCOME10)"
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value)}
              />
              <button className="btn ghost sm" type="button" onClick={applyCoupon}>
                Apply
              </button>
            </div>
            {couponMsg && (
              <div className={`alert ${couponMsg.ok ? 'ok' : 'err'}`}>{couponMsg.text}</div>
            )}

            <div className="totals" style={{ marginTop: 16 }}>
              <div>
                <span>Subtotal</span>
                <span>{fmtLocal(t.st)}</span>
              </div>
              {t.disc > 0 && (
                <div>
                  <span>Discount ({coupon})</span>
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

      {showModal && (
        <div className="modal on" role="dialog" aria-modal="true" aria-label="Razorpay not connected">
          <div className="box">
            <h3>Razorpay keys not configured</h3>
            <p>
              Online payment requires your live or test Razorpay Key ID in{' '}
              <code>src/data/config.js</code> and the deployed <code>/api</code> endpoints.
            </p>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 16 }}>
              <button
                type="button"
                className="btn"
                onClick={() => {
                  setShowModal(false);
                  finishOrder('cod-test');
                }}
              >
                Place test COD order
              </button>
              <button type="button" className="btn ghost" onClick={() => setShowModal(false)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
