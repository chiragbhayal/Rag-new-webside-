import React from 'react';
import { Link } from 'react-router-dom';

export function NotFoundPage() {
  return (
    <section className="wrap" style={{ padding: '64px 20px', textAlign: 'center' }}>
      <h1>Page not found</h1>
      <p style={{ margin: '12px 0 24px', color: 'var(--sub)' }}>
        The page you are looking for might have been moved or does not exist.
      </p>
      <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
        <Link className="btn" to="/">
          Go to homepage
        </Link>
        <Link className="btn ghost" to="/shop">
          Shop all products
        </Link>
      </div>
    </section>
  );
}
