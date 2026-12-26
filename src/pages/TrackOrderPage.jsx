import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { Breadcrumbs } from '../components/SharedSections';
import { Icon } from '../components/Icons';
import { ragPublicFetch } from '../lib/api';

const FILTERS = [
  { key: 'all', label: 'All' },
  { key: 'paid', label: 'Paid' },
  { key: 'cod', label: 'Cash on delivery' },
  { key: 'pending', label: 'Pending' },
  { key: 'cancelled', label: 'Cancelled / Refunded' },
];

function CopyBtn({ value, label }) {
  const [copied, setCopied] = useState(false);
  if (!value) return null;
  const onCopy = (e) => {
    e.stopPropagation();
    navigator.clipboard?.writeText(String(value)).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    }).catch(() => {});
  };
  return (
    <button
      type="button"
      className="oc-copy"
      title={`Copy ${label}`}
      aria-label={`Copy ${label}`}
      onClick={onCopy}
    >
      {copied ? (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="m5 12.5 4.2 4.2L19 7" />
        </svg>
      ) : (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="9" y="9" width="11" height="11" rx="2" />
          <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
        </svg>
      )}
    </button>
  );
}

function getOrderStatusBadge(o) {
  const st = String(o.status || '').toUpperCase();
  if (st === 'SUCCESS') {
    if (o.method === 'cod') return { cls: 'cod', label: 'Confirmed · COD' };
    return { cls: 'paid', label: 'Paid · Razorpay' };
  }
  if (st === 'PENDING') return { cls: 'pending', label: 'Payment pending' };
  if (st === 'REFUNDED') return { cls: 'refunded', label: 'Refunded' };
  if (st === 'FAILED') return { cls: 'failed', label: 'Payment failed' };
  if (st === 'CANCELLED') return { cls: 'failed', label: 'Cancelled' };
  return { cls: 'neutral', label: st || 'Unknown' };
}

function getShipmentMeta(status) {
  const s = String(status || '').toUpperCase();
  if (s === 'DELIVERED') return { step: 3, label: 'Delivered', cls: 'paid' };
  if (s === 'DISPATCHED') return { step: 2, label: 'Dispatched', cls: 'active' };
  if (s === 'CANCELLED') return { step: 0, label: 'Cancelled', cls: 'failed' };
  if (s === 'RETURN') return { step: 0, label: 'Returned', cls: 'refunded' };
  if (s === 'PLACED') return { step: 1, label: 'Order placed', cls: 'active' };
  return { step: 0, label: '', cls: 'neutral' };
}

function formatMoney(amount, currency, fmtINR, fmtUSD) {
  if (String(currency || 'INR').toUpperCase() === 'USD') {
    return fmtUSD(Number(amount) || 0);
  }
  return fmtINR(Number(amount) || 0);
}

export function TrackOrderPage() {
  const { user, logoutUser, productsById, config, fmtINR, fmtUSD } = useStore();
  const navigate = useNavigate();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all');
  const [query, setQuery] = useState('');
  const [expandedId, setExpandedId] = useState(null);

  let token = '';
  try {
    token = localStorage.getItem('rag-user-token') || '';
  } catch {
    token = '';
  }
  const hasSession = Boolean(user && token);

  const loadOrders = useCallback(async () => {
    if (!hasSession) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError('');
    try {
      const res = await ragPublicFetch('/storefront-checkout/my-orders', {
        headers: { Authorization: `Bearer ${token}` },
        timeoutMs: 12000,
      });
      const rows = Array.isArray(res?.data) ? res.data : [];
      setOrders(rows);
      setExpandedId((prev) => prev || (rows[0]?.order_id ?? null));
    } catch (err) {
      if (err?.status === 401) {
        logoutUser();
        navigate('/login?next=/track-order', { replace: true });
        return;
      }
      setError(err?.message || 'Unable to load your orders right now.');
    } finally {
      setLoading(false);
    }
  }, [hasSession, token, logoutUser, navigate]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const stats = useMemo(() => {
    const total = orders.length;
    const confirmed = orders.filter((o) => String(o.status).toUpperCase() === 'SUCCESS').length;
    const totalSpent = orders
      .filter((o) => String(o.status).toUpperCase() === 'SUCCESS' && String(o.currency || 'INR').toUpperCase() === 'INR')
      .reduce((s, o) => s + (Number(o.amount) || 0), 0);
    return { total, confirmed, totalSpent };
  }, [orders]);

  const filteredOrders = useMemo(() => {
    const q = query.trim().toLowerCase();
    return orders.filter((o) => {
      const st = String(o.status || '').toUpperCase();
      if (filter === 'paid' && !(st === 'SUCCESS' && o.method !== 'cod')) return false;
      if (filter === 'cod' && o.method !== 'cod') return false;
      if (filter === 'pending' && st !== 'PENDING') return false;
      if (filter === 'cancelled' && !['CANCELLED', 'REFUNDED', 'FAILED'].includes(st)) return false;

      if (!q) return true;
      const haystack = [
        o.id,
        o.payment_id,
        o.razorpay_order_id,
        ...(o.items || []).map((i) => `${i.name} ${i.flavour} ${i.size}`),
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [orders, filter, query]);

  if (!hasSession) {
    return (
      <>
        <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Track Orders' }]} />
        <section className="wrap to-page">
          <div className="oc-empty">
            <div className="oc-empty-ic">
              <Icon name="truck" />
            </div>
            <h1>Sign in to view your orders</h1>
            <p>
              See all your RAG Nutrition orders, payment details, and live delivery status in one place.
            </p>
            <div className="oc-actions" style={{ justifyContent: 'center' }}>
              <Link className="btn" to="/login?next=/track-order">
                Sign In / Create Account
              </Link>
              <a
                className="btn ghost"
                href={`https://wa.me/${config.whatsapp}?text=${encodeURIComponent('Hi RAG, I want to check my order status.')}`}
                rel="noopener noreferrer"
              >
                <Icon name="wa" />
                Ask on WhatsApp
              </a>
            </div>
          </div>
        </section>
      </>
    );
  }

  return (
    <>
      <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'My Orders' }]} />

      <section className="wrap to-page">
        <div className="to-shell">
          <div className="to-head">
            <div>
              <span className="eyebrow">Order History</span>
              <h1>Your orders</h1>
              <p>Track every order placed with <b>{user.email}</b>.</p>
            </div>
            <button type="button" className="btn ghost sm" onClick={loadOrders} disabled={loading}>
              {loading ? 'Refreshing…' : 'Refresh'}
            </button>
          </div>

          {/* Summary KPI strip */}
          <div className="to-kpis">
            <div className="to-kpi">
              <span>Total Orders</span>
              <strong>{stats.total}</strong>
            </div>
            <div className="to-kpi">
              <span>Confirmed</span>
              <strong>{stats.confirmed}</strong>
            </div>
            <div className="to-kpi">
              <span>Total Spent (INR)</span>
              <strong>{fmtINR(stats.totalSpent)}</strong>
            </div>
          </div>

          {/* Search & Status Filters */}
          <div className="to-toolbar">
            <div className="to-search">
              <Icon name="search" />
              <input
                type="search"
                placeholder="Search by Order ID, product, or Payment ID…"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
            <div className="to-filters" role="tablist" aria-label="Filter orders">
              {FILTERS.map((f) => (
                <button
                  key={f.key}
                  type="button"
                  role="tab"
                  aria-selected={filter === f.key}
                  className={`chip${filter === f.key ? ' on' : ''}`}
                  onClick={() => setFilter(f.key)}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          {error && <div className="alert err" style={{ marginBottom: 16 }}>{error}</div>}

          {loading ? (
            <div className="to-loading">
              <div className="to-skel" />
              <div className="to-skel" />
            </div>
          ) : filteredOrders.length === 0 ? (
            <div className="oc-empty">
              <div className="oc-empty-ic">
                <Icon name="bag" />
              </div>
              <h2>{orders.length === 0 ? 'No orders yet' : 'No matching orders'}</h2>
              <p>
                {orders.length === 0
                  ? 'When you place an order, it will show up here with full payment and shipping updates.'
                  : 'Try clearing your search or switching the status filter.'}
              </p>
              <div className="oc-actions" style={{ justifyContent: 'center' }}>
                {orders.length === 0 ? (
                  <Link className="btn" to="/shop">
                    Start shopping
                  </Link>
                ) : (
                  <button
                    type="button"
                    className="btn ghost"
                    onClick={() => {
                      setQuery('');
                      setFilter('all');
                    }}
                  >
                    Clear filters
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="to-list">
              {filteredOrders.map((o) => {
                const isOpen = expandedId === o.order_id;
                const badge = getOrderStatusBadge(o);
                const ship = getShipmentMeta(o.shipment_status);
                const itemCount = (o.items || []).reduce((s, it) => s + (Number(it.qty) || 1), 0);
                const placedDate = o.createdAt
                  ? new Date(o.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
                  : '—';
                const placedTime = o.createdAt
                  ? new Date(o.createdAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
                  : '';
                const totalStr = formatMoney(o.amount, o.currency, fmtINR, fmtUSD);
                const addressLine = [
                  o.customer?.address1,
                  o.customer?.address2,
                  [o.customer?.city, o.customer?.state].filter(Boolean).join(', '),
                  o.customer?.pin,
                  o.customer?.country && o.customer.country !== 'IN' ? o.customer.country : 'India',
                ]
                  .filter(Boolean)
                  .join(', ');

                const getThumb = (it) => {
                  const p = productsById[it.slug || it.id];
                  return it.img || (it.flavour && p?.fimg?.[it.flavour]) || p?.img || '';
                };

                return (
                  <article className={`to-card${isOpen ? ' open' : ''}`} key={o.order_id}>
                    <button
                      type="button"
                      className="to-card-head"
                      onClick={() => setExpandedId(isOpen ? null : o.order_id)}
                      aria-expanded={isOpen}
                    >
                      <div className="to-thumbs">
                        {(o.items || []).slice(0, 3).map((it, idx) => {
                          const src = getThumb(it);
                          return (
                            <div className="to-mini-thumb" key={`${it.id}-${idx}`}>
                              {src ? (
                                <img src={src} alt={it.name} width="46" height="46" loading="lazy" />
                              ) : (
                                <span>{String(it.name || 'R').slice(0, 1).toUpperCase()}</span>
                              )}
                            </div>
                          );
                        })}
                        {(o.items || []).length > 3 && (
                          <div className="to-mini-more">+{o.items.length - 3}</div>
                        )}
                      </div>

                      <div className="to-head-main">
                        <div className="to-id-row">
                          <strong className="oc-mono">{o.id}</strong>
                          <span className={`oc-pill ${badge.cls}`}>{badge.label}</span>
                          {ship.label && o.status === 'SUCCESS' && (
                            <span className={`oc-pill ship ${ship.cls}`}>{ship.label}</span>
                          )}
                        </div>
                        <div className="to-sub-row">
                          <span>{placedDate}{placedTime ? ` · ${placedTime}` : ''}</span>
                          <span>·</span>
                          <span>{itemCount} item{itemCount === 1 ? '' : 's'}</span>
                          {o.items?.[0]?.name && (
                            <>
                              <span className="hide-mob">·</span>
                              <span className="to-first-item hide-mob">
                                {o.items[0].name}
                                {o.items.length > 1 ? ` +${o.items.length - 1} more` : ''}
                              </span>
                            </>
                          )}
                        </div>
                      </div>

                      <div className="to-head-right">
                        <span className="to-total">{totalStr}</span>
                        <span className={`to-chev${isOpen ? ' up' : ''}`} aria-hidden="true">
                          <Icon name="down" />
                        </span>
                      </div>
                    </button>

                    {isOpen && (
                      <div className="to-body">
                        {/* Shipment Progress */}
                        {o.status === 'SUCCESS' && ship.step > 0 && (
                          <div className="to-progress">
                            {[
                              { n: 1, title: 'Order placed', sub: 'Confirmed' },
                              { n: 2, title: 'Dispatched', sub: o.tracking?.courier_name || 'In transit' },
                              { n: 3, title: 'Delivered', sub: 'Completed' },
                            ].map((st) => {
                              const done = ship.step > st.n || (ship.step === 3 && st.n === 3);
                              const active = ship.step === st.n && ship.step < 3;
                              return (
                                <div className={`to-pstep${done ? ' done' : ''}${active ? ' active' : ''}`} key={st.n}>
                                  <span className="oc-dot">
                                    {done ? (
                                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                        <path d="m5 12.5 4.2 4.2L19 7" />
                                      </svg>
                                    ) : (
                                      st.n
                                    )}
                                  </span>
                                  <div>
                                    <b>{st.title}</b>
                                    <span>{st.sub}</span>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}

                        <div className="to-detail-grid">
                          <div>
                            <h3>Items</h3>
                            <div className="oc-items" style={{ borderBottom: 0, paddingBottom: 0 }}>
                              {(o.items || []).map((it, idx) => {
                                const src = getThumb(it);
                                const p = productsById[it.slug || it.id];
                                const meta = [it.flavour, it.size, `Qty ${it.qty}`].filter(Boolean).join(' · ');
                                return (
                                  <div className="oc-item" key={`${it.id}-${idx}`}>
                                    <div className="oc-thumb">
                                      {src ? (
                                        <img src={src} alt={it.name} width="58" height="58" loading="lazy" />
                                      ) : (
                                        <span>{String(it.name || 'R').slice(0, 1).toUpperCase()}</span>
                                      )}
                                    </div>
                                    <div className="oc-item-info">
                                      {p?.url ? (
                                        <Link to={p.url} className="oc-item-name">{it.name}</Link>
                                      ) : (
                                        <div className="oc-item-name">{it.name}</div>
                                      )}
                                      <div className="oc-item-meta">{meta}</div>
                                    </div>
                                    <div className="oc-item-price">
                                      {formatMoney(Number(it.price) * Number(it.qty), o.currency, fmtINR, fmtUSD)}
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          </div>

                          <div className="to-side">
                            <div className="to-meta-box">
                              <h3>Payment &amp; summary</h3>
                              <div className="to-kv">
                                <span>Order ID</span>
                                <div><strong className="oc-mono">{o.id}</strong><CopyBtn value={o.id} label="Order ID" /></div>
                              </div>
                              {o.payment_id && (
                                <div className="to-kv">
                                  <span>Payment ID</span>
                                  <div><strong className="oc-mono">{o.payment_id}</strong><CopyBtn value={o.payment_id} label="Payment ID" /></div>
                                </div>
                              )}
                              {o.tracking?.awb_code && (
                                <div className="to-kv">
                                  <span>AWB / Courier</span>
                                  <div>
                                    <strong className="oc-mono">{o.tracking.awb_code}</strong>
                                    <CopyBtn value={o.tracking.awb_code} label="AWB" />
                                  </div>
                                </div>
                              )}
                              <div className="oc-totals" style={{ marginTop: 10, paddingTop: 12, borderTop: '1px solid var(--line)' }}>
                                <div>
                                  <span>Subtotal</span>
                                  <span>{formatMoney(o.totals?.subtotal ?? o.amount, o.currency, fmtINR, fmtUSD)}</span>
                                </div>
                                {Number(o.totals?.discount) > 0 && (
                                  <div className="oc-disc">
                                    <span>Discount{o.totals.coupon ? ` (${o.totals.coupon})` : ''}</span>
                                    <span>−{formatMoney(o.totals.discount, o.currency, fmtINR, fmtUSD)}</span>
                                  </div>
                                )}
                                <div>
                                  <span>Shipping</span>
                                  <span className={!Number(o.totals?.shipping) ? 'oc-free' : undefined}>
                                    {Number(o.totals?.shipping) ? formatMoney(o.totals.shipping, o.currency, fmtINR, fmtUSD) : 'Free'}
                                  </span>
                                </div>
                                {Number(o.totals?.cod) > 0 && (
                                  <div>
                                    <span>COD fee</span>
                                    <span>{fmtINR(o.totals.cod)}</span>
                                  </div>
                                )}
                                <div className="oc-grand" style={{ fontSize: 16 }}>
                                  <span>Total</span>
                                  <span>{totalStr}</span>
                                </div>
                              </div>
                            </div>

                            {addressLine && (
                              <div className="to-meta-box">
                                <h3>Delivery address</h3>
                                <div className="to-addr">
                                  <b>{o.customer.name}</b>
                                  <span>{o.customer.phone}</span>
                                  <p>{addressLine}</p>
                                </div>
                              </div>
                            )}

                            <div className="to-card-actions">
                              {o.tracking?.tracking_url && (
                                <a className="btn sm" href={o.tracking.tracking_url} target="_blank" rel="noopener noreferrer">
                                  Track courier
                                </a>
                              )}
                              <a
                                className="btn ghost sm"
                                href={`https://wa.me/${config.whatsapp}?text=${encodeURIComponent(
                                  `Hi RAG, I need help with my order ${o.id}`
                                )}`}
                                rel="noopener noreferrer"
                              >
                                <Icon name="wa" />
                                Order support
                              </a>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
