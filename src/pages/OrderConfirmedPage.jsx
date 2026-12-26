import React from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '../context/StoreContext';

export function OrderConfirmedPage() {
  const { lastOrder, config, fmt, fmtINR, fmtUSD } = useStore();

  if (!lastOrder) {
    return (
      <section className="wrap" style={{ padding: '48px 20px' }}>
        <h1>No recent order</h1>
        <p>
          <Link className="link" to="/shop">
            Continue shopping
          </Link>
        </p>
      </section>
    );
  }

  const reg = lastOrder.totals.currency === 'INR' ? 'in' : 'intl';
  const totalText =
    reg === 'in'
      ? fmtINR(lastOrder.totals.total)
      : fmtUSD(lastOrder.totals.amount / 100);
  const linesText = lastOrder.items
    .map(
      (i) =>
        `• ${i.name} (${[i.flavour, i.size].filter(Boolean).join(', ')}) × ${i.qty}`
    )
    .join('\n');
  const waText = `New RAG order ${lastOrder.id}\n${linesText}\nTotal: ${totalText} (${
    lastOrder.method === 'razorpay'
      ? `Paid online, ${lastOrder.payment?.razorpay_payment_id}`
      : 'Cash on delivery'
  })\n\n${lastOrder.customer.name}, ${lastOrder.customer.phone}\n${[
    lastOrder.customer.address1,
    lastOrder.customer.address2,
    lastOrder.customer.city,
    lastOrder.customer.state,
    lastOrder.customer.pin,
    lastOrder.customer.country
  ]
    .filter(Boolean)
    .join(', ')}`;

  return (
    <section className="wrap" style={{ padding: '40px 20px' }}>
      <div className="prose" style={{ maxWidth: 760 }}>
        <h1>Thank you, {lastOrder.customer.name.split(' ')[0]}!</h1>
        <p>
          Your order <b>{lastOrder.id}</b> has been placed
          {lastOrder.method === 'razorpay' ? ' and paid' : ''}. We will send updates to{' '}
          {lastOrder.customer.phone} and {lastOrder.customer.email}.
        </p>
        {lastOrder.method !== 'razorpay' && (
          <div className="callout">
            <b>One last step:</b> tap below to send your order to RAG on WhatsApp so we can
            confirm it and dispatch faster.
            <br />
            <br />
            <a
              className="btn"
              href={`https://wa.me/${config.whatsapp}?text=${encodeURIComponent(waText)}`}
              rel="noopener noreferrer"
            >
              Confirm order on WhatsApp
            </a>
          </div>
        )}
        <h2>Order summary</h2>
        <table>
          <tbody>
            {lastOrder.items.map((item, idx) => (
              <tr key={idx}>
                <td>
                  {item.name}
                  <br />
                  <small>
                    {[item.flavour, item.size].filter(Boolean).join(' · ')} × {item.qty}
                  </small>
                </td>
                <td>{fmt(item.price * item.qty, reg)}</td>
              </tr>
            ))}
            <tr>
              <th>Total</th>
              <th>{totalText}</th>
            </tr>
          </tbody>
        </table>
        <p style={{ marginTop: 20 }}>
          <Link className="btn ghost" to="/shop">
            Continue shopping
          </Link>
        </p>
      </div>
    </section>
  );
}
