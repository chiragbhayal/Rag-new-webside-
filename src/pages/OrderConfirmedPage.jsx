import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { Breadcrumbs } from '../components/SharedSections';
import { Icon } from '../components/Icons';

function CopyButton({ value, label }) {
  const [copied, setCopied] = useState(false);
  if (!value) return null;
  const onCopy = () => {
    navigator.clipboard?.writeText(String(value)).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }).catch(() => {});
  };
  return (
    <button
      type="button"
      className="oc-copy"
      onClick={onCopy}
      title={`Copy ${label}`}
      aria-label={`Copy ${label}`}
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

export function OrderConfirmedPage() {
  const { lastOrder, productsById, config, fmt, fmtINR, fmtUSD } = useStore();

  if (!lastOrder) {
    return (
      <>
        <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Order Confirmation' }]} />
        <section className="wrap oc-page">
          <div className="oc-empty">
            <div className="oc-empty-ic">
              <Icon name="bag" />
            </div>
            <h1>No recent order found</h1>
            <p>
              Once you complete a checkout, your order summary and payment confirmation will appear right here.
            </p>
            <div className="oc-actions" style={{ justifyContent: 'center' }}>
              <Link className="btn" to="/shop">
                Start shopping
              </Link>
              <Link className="btn ghost" to="/track-order">
                Track an order
              </Link>
            </div>
          </div>
        </section>
      </>
    );
  }

  const reg = lastOrder.totals?.currency === 'INR' ? 'in' : 'intl';
  const isPaid = lastOrder.method === 'razorpay';
  const paymentId = lastOrder.payment?.razorpay_payment_id || '';
  const firstName = String(lastOrder.customer?.name || 'Customer').trim().split(' ')[0];
  const itemCount = lastOrder.items.reduce((sum, i) => sum + (Number(i.qty) || 1), 0);

  const subtotalVal = Number(lastOrder.totals?.subtotal) || lastOrder.items.reduce((s, i) => s + Number(i.price) * Number(i.qty), 0);
  const discountVal = Number(lastOrder.totals?.discount) || 0;
  const shippingVal = Number(lastOrder.totals?.shipping) || 0;
  const codVal = Number(lastOrder.totals?.cod) || 0;
  const totalText =
    reg === 'in'
      ? fmtINR(lastOrder.totals.total)
      : fmtUSD((Number(lastOrder.totals.amount) || 0) / 100);

  const orderDate = lastOrder.date
    ? new Date(lastOrder.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
    : 'Today';

  const addressLine = [
    lastOrder.customer?.address1,
    lastOrder.customer?.address2,
    [lastOrder.customer?.city, lastOrder.customer?.state].filter(Boolean).join(', '),
    lastOrder.customer?.pin,
    lastOrder.customer?.country && lastOrder.customer.country !== 'IN' ? lastOrder.customer.country : 'India',
  ]
    .filter(Boolean)
    .join(', ');

  const linesText = lastOrder.items
    .map((i) => `• ${i.name} (${[i.flavour, i.size].filter(Boolean).join(', ')}) × ${i.qty}`)
    .join('\n');

  const waText = `Hi RAG, order ${lastOrder.id}\n${linesText}\nTotal: ${totalText} (${
    isPaid ? `Paid online, ${paymentId}` : 'Cash on delivery'
  })\n\n${lastOrder.customer.name}, ${lastOrder.customer.phone}\n${addressLine}`;

  return (
    <>
      <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Order Confirmed' }]} />

      <section className="wrap oc-page">
        <div className="oc-shell">
          {/* Hero Confirmation Banner */}
          <div className="oc-hero">
            <div className="oc-check" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
                <path d="m5 12.5 4.4 4.4L19 7.2" />
              </svg>
            </div>
            <span className="oc-eyebrow">{isPaid ? 'Payment Verified · Order Confirmed' : 'Order Confirmed'}</span>
            <h1>Thank you, {firstName}!</h1>
            <p className="oc-lead">
              Your order <b>{lastOrder.id}</b> has been placed{isPaid ? ' and paid' : ''}. Updates will be sent to{' '}
              <b>{lastOrder.customer.phone}</b> and <b>{lastOrder.customer.email}</b>.
            </p>

            <div className="oc-meta-grid">
              <div className="oc-meta-item">
                <span>Order ID</span>
                <div>
                  <strong className="oc-mono">{lastOrder.id}</strong>
                  <CopyButton value={lastOrder.id} label="Order ID" />
                </div>
              </div>
              <div className="oc-meta-item">
                <span>Payment Status</span>
                <div>
                  <span className={`oc-pill ${isPaid ? 'paid' : 'cod'}`}>
                    {isPaid ? 'Paid · Razorpay' : 'Cash on Delivery'}
                  </span>
                </div>
              </div>
              {paymentId ? (
                <div className="oc-meta-item">
                  <span>Payment ID</span>
                  <div>
                    <strong className="oc-mono">{paymentId}</strong>
                    <CopyButton value={paymentId} label="Payment ID" />
                  </div>
                </div>
              ) : (
                <div className="oc-meta-item">
                  <span>Amount Payable</span>
                  <div>
                    <strong>{totalText}</strong>
                  </div>
                </div>
              )}
              <div className="oc-meta-item">
                <span>Placed On</span>
                <div>
                  <strong>{orderDate}</strong>
                </div>
              </div>
            </div>
          </div>

          {/* 2-Column Details + Order Summary */}
          <div className="oc-grid">
            <div className="oc-main">
              {!isPaid && (
                <div className="oc-callout">
                  <div>
                    <h3>Confirm faster on WhatsApp</h3>
                    <p>Tap below to send your COD order summary to our dispatch team for quicker confirmation.</p>
                  </div>
                  <a
                    className="btn sm"
                    href={`https://wa.me/${config.whatsapp}?text=${encodeURIComponent(waText)}`}
                    rel="noopener noreferrer"
                  >
                    <Icon name="wa" />
                    Confirm on WhatsApp
                  </a>
                </div>
              )}

              {/* Fulfillment Timeline */}
              <div className="oc-card">
                <h2>What happens next</h2>
                <ol className="oc-steps">
                  <li className="done">
                    <span className="oc-dot">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="m5 12.5 4.2 4.2L19 7" />
                      </svg>
                    </span>
                    <div>
                      <b>Order confirmed</b>
                      <span>Received by RAG Nutrition{isPaid ? ' & payment verified' : ''}</span>
                    </div>
                  </li>
                  <li className="active">
                    <span className="oc-dot">2</span>
                    <div>
                      <b>Packed &amp; batch-verified</b>
                      <span>Sealed, quality-checked &amp; dispatched within 24–48 hours</span>
                    </div>
                  </li>
                  <li>
                    <span className="oc-dot">3</span>
                    <div>
                      <b>Out for delivery</b>
                      <span>Tracking updates sent to your phone &amp; email</span>
                    </div>
                  </li>
                </ol>
              </div>

              {/* Delivery Address Card */}
              <div className="oc-card">
                <h2>Delivery details</h2>
                <div className="oc-addr-grid">
                  <div>
                    <span className="oc-lbl">Recipient</span>
                    <b>{lastOrder.customer.name}</b>
                    <span className="oc-sub">{lastOrder.customer.phone}</span>
                    <span className="oc-sub">{lastOrder.customer.email}</span>
                  </div>
                  <div>
                    <span className="oc-lbl">Shipping Address</span>
                    <p className="oc-addr-text">{addressLine}</p>
                    {lastOrder.customer.gstin && (
                      <span className="oc-sub">GSTIN: {lastOrder.customer.gstin}</span>
                    )}
                  </div>
                </div>
              </div>

              <div className="oc-actions">
                <Link className="btn" to="/shop">
                  Continue shopping
                </Link>
                <Link className="btn ghost" to="/track-order">
                  Track order
                </Link>
                <a
                  className="oc-help-link"
                  href={`https://wa.me/${config.whatsapp}?text=${encodeURIComponent(
                    `Hi RAG, I need help with my order ${lastOrder.id}`
                  )}`}
                  rel="noopener noreferrer"
                >
                  <Icon name="wa" />
                  Need help?
                </a>
              </div>
            </div>

            {/* Right Sticky Order Summary Card */}
            <aside className="oc-card oc-summary">
              <div className="oc-sum-head">
                <h2>Order summary</h2>
                <span className="oc-count">
                  {itemCount} item{itemCount === 1 ? '' : 's'}
                </span>
              </div>

              <div className="oc-items">
                {lastOrder.items.map((item, idx) => {
                  const prod = productsById[item.id];
                  const thumb = (item.flavour && prod?.fimg?.[item.flavour]) || prod?.img || '';
                  const meta = [item.flavour, item.size, `Qty ${item.qty}`].filter(Boolean).join(' · ');
                  return (
                    <div className="oc-item" key={`${item.id}-${item.size}-${item.flavour}-${idx}`}>
                      <div className="oc-thumb">
                        {thumb ? (
                          <img src={thumb} alt={item.name} width="64" height="64" loading="lazy" />
                        ) : (
                          <span>{String(item.name || 'R').slice(0, 1).toUpperCase()}</span>
                        )}
                      </div>
                      <div className="oc-item-info">
                        {prod?.url ? (
                          <Link to={prod.url} className="oc-item-name">
                            {item.name}
                          </Link>
                        ) : (
                          <div className="oc-item-name">{item.name}</div>
                        )}
                        <div className="oc-item-meta">{meta}</div>
                      </div>
                      <div className="oc-item-price">{fmt(Number(item.price) * Number(item.qty), reg)}</div>
                    </div>
                  );
                })}
              </div>

              <div className="oc-totals">
                <div>
                  <span>Subtotal</span>
                  <span>{fmt(subtotalVal, reg)}</span>
                </div>
                {discountVal > 0 && (
                  <div className="oc-disc">
                    <span>Discount{lastOrder.coupon ? ` (${lastOrder.coupon})` : ''}</span>
                    <span>−{fmt(discountVal, reg)}</span>
                  </div>
                )}
                <div>
                  <span>Shipping</span>
                  <span className={shippingVal === 0 ? 'oc-free' : undefined}>
                    {shippingVal === 0 ? 'Free' : reg === 'in' ? fmtINR(shippingVal) : fmtUSD(config.intl.shippingUSD)}
                  </span>
                </div>
                {codVal > 0 && (
                  <div>
                    <span>COD handling fee</span>
                    <span>{fmtINR(codVal)}</span>
                  </div>
                )}
                <div className="oc-grand">
                  <span>Total</span>
                  <span>{totalText}</span>
                </div>
                <div className="oc-tax-note">
                  {reg === 'in'
                    ? 'Inclusive of all taxes (GST)'
                    : 'Customs duties, if any, are paid on delivery'}
                </div>
              </div>

              <div className="oc-trust">
                <Icon name="shield" />
                <span>100% authentic · FSSAI registered · Sealed &amp; batch coded</span>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </>
  );
}
