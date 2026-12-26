import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { ProductRail } from '../components/ProductRail';
import { ProductReviews } from '../components/ProductReviews';
import { Icon } from '../components/Icons';
import { TAG_LABELS } from '../data/siteData';

export function ProductPage({ product }) {
  const { config, productsById, fmt, addToCart } = useStore();
  const navigate = useNavigate();

  const [selectedFlavour, setSelectedFlavour] = useState(product.flavours[0] || '');
  const [selectedSize, setSelectedSize] = useState(product.sizes[0]?.label || '');
  const [qty, setQty] = useState(1);
  const [stickyOn, setStickyOn] = useState(false);
  const buyBtnRef = useRef(null);

  useEffect(() => {
    setSelectedFlavour(product.flavours[0] || '');
    setSelectedSize(product.sizes[0]?.label || '');
    setQty(1);
  }, [product]);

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

  const activeSizeObj = product.sizes.find((s) => s.label === selectedSize) || product.sizes[0];
  const currentPrice = activeSizeObj ? activeSizeObj.price : 0;
  const mainImg = (selectedFlavour && product.fimg?.[selectedFlavour]) || product.img;

  const relatedProducts = (product.related || []).map((id) => productsById[id]).filter(Boolean);

  const handleAdd = () => {
    addToCart(product.id, selectedSize, selectedFlavour, qty);
  };

  const handleBuyNow = () => {
    addToCart(product.id, selectedSize, selectedFlavour, qty, true);
    let hasToken = false;
    try {
      hasToken = Boolean(localStorage.getItem('rag-user-token'));
    } catch {
      hasToken = false;
    }
    navigate(hasToken ? '/checkout' : '/login?next=/checkout');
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
              <span>{fmt(currentPrice)}</span>
              <small>MRP, inclusive of all taxes</small>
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
