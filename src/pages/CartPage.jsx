import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { CartLine, FreeShippingBar } from '../components/Layout';
import { ragPublicFetch } from '../lib/api';

export function CartPage() {
  const { config, cart, subtotal, itemCount, fmt, user, coupon, setCoupon, catalogLoading } = useStore();
  const appliedCode = typeof coupon === 'string' ? coupon : coupon?.code || '';

  const [couponInput, setCouponInput] = useState(appliedCode);
  const [couponMsg, setCouponMsg] = useState(null);
  const [couponLoading, setCouponLoading] = useState(false);
  const [discountAmt, setDiscountAmt] = useState(0);

  let hasSession = false;
  try {
    hasSession = Boolean(user && localStorage.getItem('rag-user-token'));
  } catch {
    hasSession = false;
  }

  // Re-validate applied coupon whenever basket changes
  useEffect(() => {
    if (!appliedCode || !cart.length) {
      setDiscountAmt(0);
      return;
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
        setDiscountAmt(Number(data?.discount) || 0);
        if (data?.coupon) {
          setCoupon({ ...data.coupon, code: data.code, discount: data.discount, eligibleSlugs: data.eligibleSlugs || [] });
        }
      })
      .catch((err) => {
        if (!active) return;
        setDiscountAmt(0);
        setCouponMsg({ ok: false, text: err?.message || `Coupon ${appliedCode} no longer applies.` });
      });
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [appliedCode, JSON.stringify(cart)]);

  const handleApplyCoupon = async () => {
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
      setDiscountAmt(Number(data?.discount) || 0);
      setCouponInput(data.code);
      setCouponMsg({ ok: true, text: res?.message || `Coupon ${data.code} applied!` });
    } catch (err) {
      setCouponMsg({ ok: false, text: err?.message || 'Invalid coupon code.' });
    } finally {
      setCouponLoading(false);
    }
  };

  const handleRemoveCoupon = () => {
    setCoupon(null);
    setCouponInput('');
    setDiscountAmt(0);
    setCouponMsg(null);
  };

  const netSubtotal = Math.max(0, subtotal - discountAmt);

  return (
    <>
      <nav className="crumbs wrap" aria-label="Breadcrumb">
        <ol>
          <li>
            <Link to="/">Home</Link>
          </li>
          <li aria-current="page">Your basket</li>
        </ol>
      </nav>

      <section className="wrap">
        <h1 style={{ marginBottom: 24 }}>Your basket</h1>
        <div className="co">
          <div>
            {!cart.length ? (
              <div className="empty">
                <p>Your basket is empty.</p>
                <Link className="btn" to="/shop">
                  Start shopping
                </Link>
              </div>
            ) : (
              <>
                <FreeShippingBar subtotal={netSubtotal} />
                {cart.map((line, i) => (
                  <CartLine
                    key={`${line.id}-${line.size}-${line.flavour}`}
                    line={line}
                    index={i}
                    editable
                  />
                ))}
              </>
            )}
          </div>

          <aside className="sum">
            {!cart.length ? (
              <p>
                Need help choosing?{' '}
                <a className="link" href={`https://wa.me/${config.whatsapp}`} rel="noopener noreferrer">
                  Chat on WhatsApp
                </a>
              </p>
            ) : (
              <>
                <h2 style={{ fontSize: 20, marginBottom: 12 }}>Summary</h2>

                <div className="coupon" style={{ marginBottom: 10 }}>
                  <input
                    type="text"
                    placeholder="Coupon code"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleApplyCoupon();
                      }
                    }}
                  />
                  <button
                    className="btn ghost sm"
                    type="button"
                    disabled={couponLoading}
                    onClick={handleApplyCoupon}
                  >
                    {couponLoading ? '…' : 'Apply'}
                  </button>
                </div>
                {appliedCode && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 12.5, marginBottom: 8 }}>
                    <span style={{ color: '#067647', fontWeight: 600 }}>Coupon: {appliedCode}</span>
                    <button
                      type="button"
                      onClick={handleRemoveCoupon}
                      style={{ background: 'none', border: 'none', color: '#B42318', fontSize: 12, fontWeight: 600, cursor: 'pointer', padding: 0 }}
                    >
                      Remove
                    </button>
                  </div>
                )}
                {couponMsg && (
                  <div className={`alert ${couponMsg.ok ? 'ok' : 'err'}`} style={{ marginBottom: 12 }}>
                    {couponMsg.text}
                  </div>
                )}

                <div className="totals">
                  <div>
                    <span>Items ({itemCount})</span>
                    <span>{catalogLoading && subtotal === 0 ? 'Calculating…' : fmt(subtotal)}</span>
                  </div>
                  {discountAmt > 0 && (
                    <div style={{ color: '#067647' }}>
                      <span>Discount ({appliedCode})</span>
                      <span>−{fmt(discountAmt)}</span>
                    </div>
                  )}
                  <div>
                    <span>Shipping</span>
                    <span>Calculated at checkout</span>
                  </div>
                  <div className="grand">
                    <span>Subtotal</span>
                    <span>{catalogLoading && netSubtotal === 0 ? 'Calculating…' : fmt(netSubtotal)}</span>
                  </div>
                </div>
                <Link className="btn block" to="/checkout" style={{ marginTop: 16 }}>
                  Checkout securely
                </Link>
                {!hasSession && (
                  <p className="note" style={{ marginTop: 8, textAlign: 'center' }}>
                    No account needed · <Link className="link" to="/login?next=/checkout">Sign in</Link> for saved addresses
                  </p>
                )}
                <p className="note" style={{ marginTop: 10 }}>
                  UPI · Cards · Net banking · Wallets · COD
                </p>
              </>
            )}
          </aside>
        </div>
      </section>
    </>
  );
}
