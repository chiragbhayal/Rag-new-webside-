import React from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { CartLine, FreeShippingBar } from '../components/Layout';

export function CartPage() {
  const { config, cart, subtotal, itemCount, fmt, user } = useStore();
  let hasSession = false;
  try {
    hasSession = Boolean(user && localStorage.getItem('rag-user-token'));
  } catch {
    hasSession = false;
  }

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
                <FreeShippingBar subtotal={subtotal} />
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
                <div className="totals">
                  <div>
                    <span>Items ({itemCount})</span>
                    <span>{fmt(subtotal)}</span>
                  </div>
                  <div>
                    <span>Shipping</span>
                    <span>Calculated at checkout</span>
                  </div>
                  <div className="grand">
                    <span>Subtotal</span>
                    <span>{fmt(subtotal)}</span>
                  </div>
                </div>
                <Link className="btn block" to={hasSession ? '/checkout' : '/login?next=/checkout'} style={{ marginTop: 16 }}>
                  {hasSession ? 'Checkout securely' : 'Sign in to checkout'}
                </Link>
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
