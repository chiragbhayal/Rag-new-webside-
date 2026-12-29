import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { ProductRail } from '../components/ProductRail';
import { ProductReviews } from '../components/ProductReviews';
import { Icon } from '../components/Icons';
import { TAG_LABELS } from '../data/siteData';
import { ragPublicFetch } from '../lib/api';

export function ProductPage({ product }) {
  const { config, productsById, fmt, addToCart, coupon, setCoupon } = useStore();
  const navigate = useNavigate();

  const [selectedFlavour, setSelectedFlavour] = useState(product.flavours[0] || '');
  const [selectedSize, setSelectedSize] = useState(product.sizes[0]?.label || '');
  const [qty, setQty] = useState(1);
  const [stickyOn, setStickyOn] = useState(false);
  const [offers, setOffers] = useState([]);
  const [couponInput, setCouponInput] = useState('');
  const [couponLoading, setCouponLoading] = useState(false);
  const [couponFeedback, setCouponFeedback] = useState(null);
  const buyBtnRef = useRef(null);

  useEffect(() => {
    setSelectedFlavour(product.flavours[0] || '');
    setSelectedSize(product.sizes[0]?.label || '');
    setQty(1);
    setCouponFeedback(null);
    let active = true;
    ragPublicFetch(`/store-coupons/product/${encodeURIComponent(product.slug)}`)
      .then((res) => {
        if (active) setOffers(Array.isArray(res?.data) ? res.data : []);
      })
      .catch(() => {
        if (active) setOffers([]);
      });
    return () => {
      active = false;
    };
  }, [product]);

  const appliedCode = typeof coupon === 'string' ? coupon : coupon?.code || '';
  const appliedObj = typeof coupon === 'object' && coupon ? coupon : null;
  const isAppliedEligibleHere =
    appliedObj &&
    (appliedObj.scope === 'ALL' ||
      (Array.isArray(appliedObj.eligibleSlugs) && appliedObj.eligibleSlugs.includes(product.slug)) ||
      (Array.isArray(appliedObj.applicableProductSlugs) && appliedObj.applicableProductSlugs.includes(product.slug)));

  const activeSizeObj = product.sizes.find((s) => s.label === selectedSize) || product.sizes[0];
  const currentPrice = activeSizeObj ? activeSizeObj.price : 0;
  const lineSubtotal = currentPrice * qty;

  let productSavings = 0;
  if (isAppliedEligibleHere && lineSubtotal >= (Number(appliedObj.minOrderAmount) || 0)) {
    if (appliedObj.discountType === 'percent') {
      productSavings = Math.round((lineSubtotal * Number(appliedObj.discountValue || 0)) / 100);
      if (Number(appliedObj.maxDiscountAmount) > 0) {
        productSavings = Math.min(productSavings, Number(appliedObj.maxDiscountAmount));
      }
    } else if (appliedObj.discountType === 'flat') {
      productSavings = Math.min(lineSubtotal, Math.round(Number(appliedObj.discountValue || 0)));
    }
  }
  const discountedLineTotal = Math.max(0, lineSubtotal - productSavings);

  const handleApplyCoupon = async (rawCode) => {
    const code = String(rawCode != null ? rawCode : couponInput).trim().toUpperCase();
    if (!code) {
      setCouponFeedback({ ok: false, text: 'Enter a coupon code.' });
      return;
    }
    setCouponLoading(true);
    setCouponFeedback(null);
    try {
      const res = await ragPublicFetch('/store-coupons/apply', {
        method: 'POST',
        body: JSON.stringify({
          code,
          items: [{ id: product.slug, slug: product.slug, size: selectedSize, qty }],
        }),
      });
      const data = res?.data;
      if (data?.coupon) {
        setCoupon({
          ...data.coupon,
          code: data.code,
          discount: data.discount,
          eligibleSlugs: data.eligibleSlugs || [product.slug],
        });
        setCouponInput(data.code);
        setCouponFeedback({ ok: true, text: res?.message || `Coupon ${data.code} applied!` });
      }
    } catch (err) {
      setCouponFeedback({ ok: false, text: err?.message || 'Coupon is not valid for this product.' });
    } finally {
      setCouponLoading(false);
    }
  };

  const handleRemoveCoupon = () => {
    setCoupon(null);
    setCouponInput('');
    setCouponFeedback(null);
  };

  useEffect(() => {
    const el = buyBtnRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    document.body.classList.add('has-sticky');
    const obs = new IntersectionObserver((entries) => {
      setStickyOn(!entries[0].isIntersecting && entries[0].boundingClientRect.top < 0);
    });
    obs.observe(el);
    return () => {
      obs.disconnect();
      document.body.classList.remove('has-sticky');
    };
  }, [product]);

  const mainImg = (selectedFlavour && product.fimg?.[selectedFlavour]) || product.img;

  const relatedProducts = (product.related || []).map((id) => productsById[id]).filter(Boolean);

  const handleAdd = () => {
    addToCart(product.id, selectedSize, selectedFlavour, qty);
  };

  const handleBuyNow = () => {
    addToCart(product.id, selectedSize, selectedFlavour, qty, true);
    navigate('/checkout');
  };

  return (
    <>
      {product.crumbs && product.crumbs.length > 0 && (
        <nav className="crumbs wrap" aria-label="Breadcrumb">
          <ol>
            {product.crumbs.map((c, idx) =>
              c.to ? (
                <li key={idx}>
                  <Link to={c.to}>{c.label}</Link>
                </li>
              ) : (
                <li key={idx} aria-current="page">
                  {c.label}
                </li>
              )
            )}
          </ol>
        </nav>
      )}

      <section className="wrap">
        <div className="pdp">
          <div className="gallery">
            <div className="gmain">
              {mainImg && (
                <img
                  src={mainImg}
                  alt={`RAG ${product.name}`}
                  width="900"
                  height="900"
                  fetchPriority="high"
                />
              )}
            </div>
          </div>

          <div className="pinfo">
            {product.tags.map((t) =>
              TAG_LABELS[t] ? (
                <span key={t} className={`tag ${TAG_LABELS[t][1]}`} style={{ marginRight: 6 }}>
                  {TAG_LABELS[t][0]}
                </span>
              ) : null
            )}
            <h1>{product.name}</h1>
            {product.short && <p className="lead">{product.short}</p>}

            <div className="facts">
              <span>{product.form}</span>
              {product.facts.map((f) => (
                <span key={f}>{f}</span>
              ))}
            </div>

            <div className="pprice">
              <span>{fmt(productSavings > 0 ? Math.max(0, currentPrice - Math.round(productSavings / qty)) : currentPrice)}</span>
              {productSavings > 0 && (
                <s style={{ marginLeft: 8, color: '#8C7F78', fontSize: 16, fontWeight: 500 }}>{fmt(currentPrice)}</s>
              )}
              <small>
                {productSavings > 0
                  ? `With coupon ${appliedCode} · You save ${fmt(productSavings)} (${qty}×)`
                  : 'MRP, inclusive of all taxes'}
              </small>
            </div>

            {/* Product-level Coupon Box */}
            <div
              style={{
                margin: '16px 0',
                padding: 14,
                borderRadius: 12,
                border: '1px dashed #C8A27C',
                background: '#FAF6F1',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: offers.length > 0 ? 10 : 8 }}>
                <span style={{ fontSize: 12.5, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: '#5A3123' }}>
                  Apply Coupon on This Product
                </span>
                {appliedCode && isAppliedEligibleHere && (
                  <button
                    type="button"
                    onClick={handleRemoveCoupon}
                    style={{ background: 'none', border: 'none', color: '#B42318', fontSize: 12, fontWeight: 600, cursor: 'pointer', padding: 0 }}
                  >
                    Remove {appliedCode}
                  </button>
                )}
              </div>

              {offers.length > 0 && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
                  {offers.map((off) => {
                    const isActive = appliedCode === off.code;
                    return (
                      <button
                        key={off.code}
                        type="button"
                        onClick={() => handleApplyCoupon(off.code)}
                        disabled={couponLoading}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 8,
                          padding: '6px 10px',
                          borderRadius: 8,
                          cursor: 'pointer',
                          border: isActive ? '1.5px solid #067647' : '1px solid #DECBB7',
                          background: isActive ? '#ECFDF3' : '#FFFFFF',
                          color: isActive ? '#067647' : '#2E1912',
                          fontSize: 12,
                          textAlign: 'left',
                        }}
                      >
                        <strong style={{ fontFamily: 'monospace', letterSpacing: '0.04em' }}>{off.code}</strong>
                        <span>{off.valueLabel}</span>
                        {off.minOrderAmount > 0 && (
                          <span style={{ opacity: 0.7 }}>· min {fmt(off.minOrderAmount)}</span>
                        )}
                        <span style={{ fontWeight: 700, textDecoration: 'underline', marginLeft: 2 }}>
                          {isActive ? 'Applied ✓' : 'Apply'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}

              <div className="coupon" style={{ margin: 0 }}>
                <input
                  type="text"
                  placeholder="Enter coupon code"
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
                  onClick={() => handleApplyCoupon()}
                >
                  {couponLoading ? 'Checking…' : 'Apply'}
                </button>
              </div>

              {couponFeedback && (
                <div className={`alert ${couponFeedback.ok ? 'ok' : 'err'}`} style={{ marginTop: 8, marginBottom: 0 }}>
                  {couponFeedback.text}
                </div>
              )}
              {!couponFeedback && isAppliedEligibleHere && productSavings > 0 && (
                <div style={{ marginTop: 8, fontSize: 12.5, color: '#067647', fontWeight: 600 }}>
                  Applied {appliedCode}: save {fmt(productSavings)} · total {fmt(discountedLineTotal)}
                </div>
              )}
            </div>

            {product.flavours.length > 0 && (
              <div className="opt">
                <label className="h">
                  Flavour: <b>{selectedFlavour}</b>
                </label>
                <div className="swatches">
                  {product.flavours.map((fl) => (
                    <button
                      key={fl}
                      type="button"
                      aria-pressed={selectedFlavour === fl}
                      onClick={() => setSelectedFlavour(fl)}
                    >
                      {fl}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {product.sizes.length > 0 && (
              <div className="opt">
                <label className="h">
                  Size: <b>{selectedSize}</b>
                </label>
                <div className="swatches">
                  {product.sizes.map((s) => (
                    <button
                      key={s.label}
                      type="button"
                      aria-pressed={selectedSize === s.label}
                      onClick={() => setSelectedSize(s.label)}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="buyrow">
              <div className="qty">
                <button
                  type="button"
                  aria-label="Decrease quantity"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                >
                  −
                </button>
                <input
                  type="number"
                  value={qty}
                  min={1}
                  max={20}
                  aria-label="Quantity"
                  onChange={(e) => setQty(Math.max(1, Math.min(20, Number(e.target.value) || 1)))}
                />
                <button
                  type="button"
                  aria-label="Increase quantity"
                  onClick={() => setQty((q) => Math.min(20, q + 1))}
                >
                  +
                </button>
              </div>
              <button className="btn" type="button" ref={buyBtnRef} onClick={handleAdd}>
                Add to basket
              </button>
            </div>

            <button
              className="btn ghost block"
              type="button"
              style={{ marginTop: 10 }}
              onClick={handleBuyNow}
            >
              Buy it now
            </button>

            <ul className="perks">
              <li>
                <Icon name="truck" />
                Free delivery in India above ₹999 · Dispatched in 24–48 hours
              </li>
              <li>
                <Icon name="gift" />
                Cash on delivery available across India
              </li>
              <li>
                <Icon name="shield" />
                100% authentic · FSSAI registered · Sealed &amp; batch coded
              </li>
              <li>
                <Icon name="return" />
                Easy returns on damaged or wrong items
              </li>
            </ul>

            <a
              className="wa-cta"
              href={`https://wa.me/${config.whatsapp}?text=${encodeURIComponent(
                `Hi RAG, I have a question about ${product.name}`
              )}`}
              rel="noopener noreferrer"
            >
              <Icon name="wa" />
              <span>
                Questions? <b>Chat with a RAG expert on WhatsApp</b>
              </span>
            </a>

            {product.accordions && product.accordions.length > 0 && (
              <div className="acc">
                {product.accordions
                  .filter((acc) => String(acc.title || '').toLowerCase() !== 'reviews')
                  .map((acc) => (
                    <details key={acc.title} open={acc.open}>
                      <summary>{acc.title}</summary>
                      <div className="in" dangerouslySetInnerHTML={{ __html: acc.html }} />
                    </details>
                  ))}
              </div>
            )}
          </div>
        </div>
      </section>

      <ProductReviews product={product} />

      {relatedProducts.length > 0 && (
        <ProductRail title="You may also like" products={relatedProducts} />
      )}

      <div className={`stickybuy${stickyOn ? ' on' : ''}`}>
        <div>
          <div style={{ fontSize: 13, fontWeight: 600 }}>{product.name}</div>
          <div style={{ fontWeight: 600 }}>{fmt(currentPrice)}</div>
        </div>
        <button type="button" className="btn sm" onClick={handleAdd}>
          Add to basket
        </button>
      </div>
    </>
  );
}
