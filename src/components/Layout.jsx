import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { NAV_ITEMS, FOOTER_COLUMNS } from '../data/navigation';
import { Icon, IconSprite } from './Icons';
import { CookieBanner } from './CookieBanner';
import { filterAndSortProducts, minProductPrice } from '../utils/productSearch';

export function CartLine({ line, index, editable = true, formatOverride = null }) {
  const { productsById, priceOf, lineImg, fmt, setLineQty, closeDrawer } = useStore();
  const product = productsById[line.id];
  if (!product) return null;

  const variant = [line.flavour, line.size].filter(Boolean).join(' · ');
  const linePrice = priceOf(line) * line.qty;

  return (
    <div className="citem">
      {lineImg(line) && <img src={lineImg(line)} alt={product.name} width="72" height="72" />}
      <div>
        <h4>
          <Link to={product.url} onClick={closeDrawer}>
            {product.name}
          </Link>
        </h4>
        <div className="v">{variant}</div>
        {editable ? (
          <>
            <div className="qty">
              <button type="button" onClick={() => setLineQty(index, line.qty - 1)} aria-label="Decrease">
                −
              </button>
              <input value={line.qty} aria-label="Quantity" readOnly />
              <button type="button" onClick={() => setLineQty(index, line.qty + 1)} aria-label="Increase">
                +
              </button>
            </div>
            <button className="rm" type="button" onClick={() => setLineQty(index, 0)}>
              Remove
            </button>
          </>
        ) : (
          <div className="v">Qty {line.qty}</div>
        )}
      </div>
      <div className="lp">{formatOverride ? formatOverride(linePrice) : fmt(linePrice)}</div>
    </div>
  );
}

export function FreeShippingBar({ subtotal }) {
  const { region, toUSD, fmtINR, fmtUSD, config } = useStore();
  if (region !== 'in') {
    const u = toUSD(subtotal);
    const f = config.intl.freeAboveUSD;
    if (u >= f) {
      return (
        <div className="freebar">
          You have unlocked <b>free international shipping</b>.
        </div>
      );
    }
    return (
      <div className="freebar">
        Add <b>{fmtUSD(f - u)}</b> more for free international shipping
        <i>
          <b style={{ width: `${Math.min(100, (u / f) * 100)}%` }} />
        </i>
      </div>
    );
  }
  const fa = config.india.freeAbove;
  if (subtotal >= fa) {
    return (
      <div className="freebar">
        You have unlocked <b>free delivery</b>.
      </div>
    );
  }
  return (
    <div className="freebar">
      Add <b>{fmtINR(fa - subtotal)}</b> more for free delivery
      <i>
        <b style={{ width: `${Math.min(100, (subtotal / fa) * 100)}%` }} />
      </i>
    </div>
  );
}

export function Layout({ children }) {
  const {
    config,
    products,
    productsById,
    region,
    setRegion,
    cart,
    subtotal,
    itemCount,
    user,
    fmt,
    activeDrawer,
    openDrawer,
    closeDrawer,
    toast
  } = useStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const searchWrapRef = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();

  const liveMatches = useMemo(() => {
    const q = searchTerm.trim();
    if (!q) return [];
    return filterAndSortProducts(products, { query: q });
  }, [products, searchTerm]);

  useEffect(() => {
    closeDrawer();
    setSearchOpen(false);
    if (location.pathname === '/search') {
      const qs = new URLSearchParams(location.search).get('q') || '';
      setSearchTerm(qs);
    }
    if (!location.hash) {
      window.scrollTo(0, 0);
    }
  }, [location.pathname, location.search]);

  useEffect(() => {
    const onDocClick = (e) => {
      if (searchWrapRef.current && !searchWrapRef.current.contains(e.target)) {
        setSearchOpen(false);
      }
    };
    const onEsc = (e) => {
      if (e.key === 'Escape') setSearchOpen(false);
    };
    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('keydown', onEsc);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', onEsc);
    };
  }, []);

  const onSearchSubmit = (e) => {
    e.preventDefault();
    const q = searchTerm.trim();
    setSearchOpen(false);
    navigate(q ? `/search?q=${encodeURIComponent(q)}` : '/search');
  };

  return (
    <>
      <IconSprite />
      <a className="skip" href="#main">
        Skip to content
      </a>

      <div className="region">
        <div className="wrap">
          <span>Shipping to:</span>
          <button type="button" aria-pressed={region === 'in'} onClick={() => setRegion('in')}>
            India (₹ INR)
          </button>
          <button type="button" aria-pressed={region === 'intl'} onClick={() => setRegion('intl')}>
            International ($ USD)
          </button>
        </div>
      </div>

      <div className="usp">
        <ul>
          <li>100% authentic &amp; sealed packs</li>
          <li>Free delivery in India above ₹999</li>
          <li>Shipping across India &amp; worldwide</li>
          <li>Powders · Tablets · Capsules · Softgels</li>
          <li>FSSAI registered · GST &amp; MSME registered</li>
        </ul>
      </div>

      <header className="hd">
        <div className="wrap hrow">
          <button
            className="burger"
            type="button"
            aria-label="Open menu"
            onClick={() => openDrawer('menu')}
          >
            <Icon name="menu" />
          </button>
          <Link className="logo" to="/" aria-label="RAG home">
            <img src="/assets/rag-logo.png" alt="RAG Nutrition" width="150" height="54" />
          </Link>
          <form className="search" role="search" onSubmit={onSearchSubmit} ref={searchWrapRef}>
            <label className="sr" htmlFor="q">
              Search products
            </label>
            <input
              id="q"
              name="q"
              type="search"
              placeholder="Search for whey, creatine, omega 3…"
              autoComplete="off"
              value={searchTerm}
              onFocus={() => setSearchOpen(true)}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setSearchOpen(true);
              }}
            />
            {searchTerm && (
              <button
                type="button"
                className="sclear"
                aria-label="Clear search"
                onClick={() => {
                  setSearchTerm('');
                  setSearchOpen(false);
                }}
              >
                ×
              </button>
            )}
            <button type="submit" aria-label="Search">
              <Icon name="search" />
            </button>
            {searchOpen && searchTerm.trim() && (
              <div className="sdrop" role="listbox" aria-label="Search suggestions">
                {liveMatches.length > 0 ? (
                  <>
                    {liveMatches.slice(0, 6).map((p) => (
                      <Link
                        key={p.id}
                        className="sitem"
                        to={p.url}
                        onClick={() => setSearchOpen(false)}
                      >
                        {p.img && <img src={p.img} alt="" width="44" height="44" />}
                        <div>
                          <b>{p.name}</b>
                          <span>
                            {p.cat} · {p.form}
                          </span>
                        </div>
                        <small>{fmt(minProductPrice(p))}</small>
                      </Link>
                    ))}
                    <Link
                      className="sall"
                      to={`/search?q=${encodeURIComponent(searchTerm.trim())}`}
                      onClick={() => setSearchOpen(false)}
                    >
                      View all {liveMatches.length} result{liveMatches.length === 1 ? '' : 's'} →
                    </Link>
                  </>
                ) : (
                  <div className="sempty">No products match &quot;{searchTerm.trim()}&quot;</div>
                )}
              </div>
            )}
          </form>
          <div className="hicons">
            <Link className="hicon help" to="/contact" aria-label="Help">
              <Icon name="chat" />
              <span>Help</span>
            </Link>
            <Link
              className="hicon help"
              to="/login"
              aria-label={user ? `Account (${user.name.split(' ')[0]})` : 'Login'}
            >
              <Icon name="user" />
              <span>{user ? user.name.split(' ')[0] : 'Login'}</span>
            </Link>
            <button
              className="hicon bagbtn"
              type="button"
              onClick={() => openDrawer('cart')}
              aria-label="Open basket"
            >
              <Icon name="bag" />
              <span>Basket</span>
              <b className="badge">{itemCount}</b>
            </button>
          </div>
        </div>

        <nav className="mainnav" aria-label="Main">
          <div className="wrap" style={{ position: 'static' }}>
            <ul className="navlist">
              {NAV_ITEMS.map((item) => (
                <li key={item.label}>
                  <Link to={item.to}>{item.label}</Link>
                  {item.columns && (
                    <div className="mega">
                      <div className="wrap">
                        {item.columns.map((col) => (
                          <div key={col.title}>
                            <h4>{col.title}</h4>
                            <ul>
                              {col.links.map((lk) => (
                                <li key={lk.label}>
                                  <Link to={lk.to}>{lk.label}</Link>
                                </li>
                              ))}
                            </ul>
                          </div>
                        ))}
                        {item.featuredIds && (
                          <div>
                            <h4>Featured</h4>
                            {item.featuredIds.map((id) => {
                              const fp = productsById[id];
                              if (!fp) return null;
                              const mn = Math.min(...fp.sizes.map((s) => s.price));
                              return (
                                <Link className="feat" key={fp.id} to={fp.url}>
                                  {fp.img && <img src={fp.img} alt="" width="56" height="56" loading="lazy" />}
                                  <span>
                                    {fp.name}
                                    <br />
                                    <small>From {fmt(mn)}</small>
                                  </span>
                                </Link>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </nav>
      </header>

      <div
        className={`scrim${activeDrawer ? ' on' : ''}`}
        onClick={closeDrawer}
        aria-hidden={!activeDrawer}
      />

      <aside
        className={`drawer left${activeDrawer === 'menu' ? ' on' : ''}`}
        id="menu"
        aria-label="Menu"
        aria-hidden={activeDrawer !== 'menu'}
      >
        <div className="dhead">
          <Link className="logo" to="/" onClick={closeDrawer}>
            <img src="/assets/rag-logo.png" alt="RAG Nutrition" width="150" height="54" />
          </Link>
          <button className="xbtn" type="button" onClick={closeDrawer} aria-label="Close menu">
            <Icon name="x" />
          </button>
        </div>
        <nav className="dbody mnav">
          {NAV_ITEMS.map((item) =>
            item.columns ? (
              <details key={item.label}>
                <summary>
                  {item.label}
                  <Icon name="down" />
                </summary>
                <ul>
                  {item.columns.flatMap((c) => c.links).map((lk) => (
                    <li key={`${item.label}-${lk.label}`}>
                      <Link to={lk.to} onClick={closeDrawer}>
                        {lk.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </details>
            ) : (
              <Link key={item.label} to={item.to} onClick={closeDrawer}>
                {item.label}
              </Link>
            )
          )}
          <Link to="/login" onClick={closeDrawer}>
            {user ? `Account (${user.name.split(' ')[0]})` : 'Login / Sign up'}
          </Link>
          <Link to="/about" onClick={closeDrawer}>
            About RAG
          </Link>
          <Link to="/contact" onClick={closeDrawer}>
            Contact us
          </Link>
          <Link to="/track-order" onClick={closeDrawer}>
            Track order
          </Link>
        </nav>
      </aside>

      <aside
        className={`drawer right${activeDrawer === 'cart' ? ' on' : ''}`}
        id="cart"
        aria-label="Basket"
        aria-hidden={activeDrawer !== 'cart'}
      >
        <div className="dhead">
          <h2>Your basket</h2>
          <button className="xbtn" type="button" onClick={closeDrawer} aria-label="Close basket">
            <Icon name="x" />
          </button>
        </div>
        <div className="dbody">
          {!cart.length ? (
            <div className="empty">
              <p>Your basket is empty.</p>
              <Link className="btn" to="/shop" onClick={closeDrawer}>
                Start shopping
              </Link>
            </div>
          ) : (
            <>
              <FreeShippingBar subtotal={subtotal} />
              {cart.map((line, i) => (
                <CartLine key={`${line.id}-${line.size}-${line.flavour}`} line={line} index={i} editable />
              ))}
            </>
          )}
        </div>
        {cart.length > 0 && (
          <div className="dfoot">
            <div className="totals">
              <div className="grand">
                <span>Subtotal</span>
                <span>{fmt(subtotal)}</span>
              </div>
            </div>
            <p className="note">Shipping and discounts calculated at checkout.</p>
            <Link
              className="btn block"
              to={user ? '/checkout' : '/login?next=/checkout'}
              onClick={closeDrawer}
            >
              {user ? 'Checkout securely' : 'Sign in to checkout'}
            </Link>
            <Link
              className="btn ghost block"
              to="/cart"
              onClick={closeDrawer}
              style={{ marginTop: 8 }}
            >
              View basket
            </Link>
          </div>
        )}
      </aside>

      <main id="main">{children}</main>

      <footer className="ft">
        <div className="wrap">
          <div className="fcols">
            <div className="fabout">
              <Link className="logo" to="/" aria-label="RAG Strength & Nutrition home">
                <img src="/assets/rag-logo.png" alt="RAG Nutrition" width="176" height="63" />
              </Link>
              <span className="fname">{config.legal}</span>
              <p style={{ marginTop: 12 }}>
                Premium protein, sports nutrition, vitamins, wellness and nutraceutical supplements,
                made in India to FSSAI standards and shipped worldwide.
              </p>
              <p style={{ margin: 0 }}>
                <a href={`tel:${config.phoneE164}`}>{config.phone}</a>
                <br />
                <a href={`mailto:${config.email}`}>{config.email}</a>
              </p>
              <div className="social">
                {config.instagram && !/^https?:\/\/(www\.)?instagram\.com\/?$/i.test(config.instagram) && (
                  <a href={config.instagram} aria-label="RAG on Instagram" rel="noopener noreferrer">
                    <Icon name="ig" />
                  </a>
                )}
                {config.facebook && !/^https?:\/\/(www\.)?facebook\.com\/?$/i.test(config.facebook) && (
                  <a href={config.facebook} aria-label="RAG on Facebook" rel="noopener noreferrer">
                    <Icon name="fb" />
                  </a>
                )}
                {config.youtube && !/^https?:\/\/(www\.)?youtube\.com\/?$/i.test(config.youtube) && (
                  <a href={config.youtube} aria-label="RAG on YouTube" rel="noopener noreferrer">
                    <Icon name="yt" />
                  </a>
                )}
                <a
                  href={`https://wa.me/${config.whatsapp}`}
                  aria-label="Chat with RAG on WhatsApp"
                  rel="noopener noreferrer"
                >
                  <Icon name="wa" />
                </a>
              </div>
            </div>
            {FOOTER_COLUMNS.map((col) => (
              <div key={col.title}>
                <h4>{col.title}</h4>
                <ul>
                  {col.links.map((lk) => (
                    <li key={lk.label}>
                      <Link to={lk.to}>{lk.label}</Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="fbot">
            <div className="pay">
              <span>UPI</span>
              <span>Visa</span>
              <span>Mastercard</span>
              <span>RuPay</span>
              <span>Net banking</span>
              <span>Wallets</span>
              <span>Cash on delivery</span>
              <span>Secured by Razorpay</span>
            </div>
            <div>
              <Link to="/privacy-policy">Privacy policy</Link> ·{' '}
              <Link to="/terms">Terms &amp; conditions</Link> ·{' '}
              <Link to="/returns-refunds">Refund policy</Link> ·{' '}
              <Link to="/delivery-information">Shipping policy</Link> ·{' '}
              <Link to="/disclaimer">Disclaimer</Link>
            </div>
            <div>
              © 2026 {config.legal}. All rights reserved. {config.address}. FSSAI Reg. No.{' '}
              {config.fssai} · GSTIN {config.gstin} · {config.udyam}
            </div>
            <div>
              These products are food supplements and are not intended to diagnose, treat, cure or
              prevent any disease. Not for medicinal use.
            </div>
          </div>
        </div>
      </footer>

      <CookieBanner />

      <a
        className="wa"
        href={`https://wa.me/${config.whatsapp}?text=Hi%20RAG%2C%20I%20need%20help%20choosing%20a%20product`}
        aria-label="Chat with RAG on WhatsApp"
        rel="noopener noreferrer"
      >
        <Icon name="wa" />
      </a>

      <div className={`toast${toast ? ' on' : ''}`} role="status" aria-live="polite">
        {toast && (
          <>
            {toast.message}
            {toast.link && (
              <>
                {' · '}
                <Link to={toast.link.to} onClick={() => toast && null}>
                  {toast.link.label}
                </Link>
              </>
            )}
          </>
        )}
      </div>
    </>
  );
}
