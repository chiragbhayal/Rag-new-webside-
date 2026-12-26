import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '../context/StoreContext';

export function InfoPage({ page }) {
  const { config } = useStore();
  const [statusMsg, setStatusMsg] = useState('');

  if (page.slug === 'contact') {
    return (
      <>
        <nav className="crumbs wrap" aria-label="Breadcrumb">
          <ol>
            <li>
              <Link to="/">Home</Link>
            </li>
            <li aria-current="page">Contact us</li>
          </ol>
        </nav>
        <section className="wrap">
          <div className="prose">
            <h1>Contact us</h1>
            <p className="meta">Questions about products, orders, bulk or gym supply? Reach us directly.</p>
            <p>
              <b>Phone / WhatsApp:</b>{' '}
              <a className="link" href={`tel:${config.phoneE164}`}>
                {config.phone}
              </a>
              <br />
              <b>Email:</b>{' '}
              <a className="link" href={`mailto:${config.email}`}>
                {config.email}
              </a>
              <br />
              <b>Address:</b> {config.address}
            </p>
            <form
              id="bulk"
              onSubmit={(e) => {
                e.preventDefault();
                const fd = new FormData(e.currentTarget);
                const msg = ['Name', 'Phone', 'Email', 'Topic', 'Message']
                  .map((k) => `${k}: ${fd.get(k) || ''}`)
                  .join('\n');
                window.open(
                  `https://wa.me/${config.whatsapp}?text=${encodeURIComponent('Hi RAG,\n' + msg)}`,
                  '_blank',
                  'noopener'
                );
                setStatusMsg('Opening WhatsApp with your message…');
              }}
            >
              <div className="fgrid">
                <div className="field">
                  <label htmlFor="cn">Name</label>
                  <input id="cn" name="Name" required />
                </div>
                <div className="field">
                  <label htmlFor="cp">Phone</label>
                  <input id="cp" name="Phone" type="tel" required />
                </div>
                <div className="field full">
                  <label htmlFor="ce">Email</label>
                  <input id="ce" name="Email" type="email" />
                </div>
                <div className="field full">
                  <label htmlFor="ct">Topic</label>
                  <select id="ct" name="Topic">
                    <option>Product advice</option>
                    <option>Order help</option>
                    <option>Bulk / gym order</option>
                    <option>Distribution</option>
                  </select>
                </div>
                <div className="field full">
                  <label htmlFor="cm">Message</label>
                  <textarea id="cm" name="Message" rows={4} required />
                </div>
              </div>
              <button className="btn" type="submit" style={{ marginTop: 14 }}>
                Send on WhatsApp
              </button>
              {statusMsg && <div className="alert ok" style={{ marginTop: 12 }}>{statusMsg}</div>}
            </form>
          </div>
        </section>
      </>
    );
  }

  if (page.slug === 'authenticity') {
    return (
      <>
        <nav className="crumbs wrap" aria-label="Breadcrumb">
          <ol>
            <li>
              <Link to="/">Home</Link>
            </li>
            <li aria-current="page">Check authenticity</li>
          </ol>
        </nav>
        <section className="wrap">
          <div className="prose">
            <h1>Check authenticity</h1>
            <p>Enter the batch number printed on your RAG pack to verify your product.</p>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const batch = new FormData(e.currentTarget).get('batch');
                setStatusMsg(batch);
              }}
              style={{ display: 'flex', gap: 10, maxWidth: 480, flexWrap: 'wrap', marginBottom: 16 }}
            >
              <input
                name="batch"
                required
                placeholder="Enter batch number"
                style={{ flex: 1, height: 46, border: '1px solid var(--line)', borderRadius: 10, padding: '0 14px' }}
              />
              <button className="btn" type="submit">
                Verify
              </button>
            </form>
            {statusMsg && (
              <div className="alert info">
                Batch lookup will go live soon. Meanwhile{' '}
                <a
                  className="link"
                  href={`https://wa.me/${config.whatsapp}?text=${encodeURIComponent(
                    `Please verify batch ${statusMsg}`
                  )}`}
                  rel="noopener noreferrer"
                >
                  send this batch number on WhatsApp
                </a>{' '}
                and we will confirm within minutes.
              </div>
            )}
          </div>
        </section>
      </>
    );
  }

  if (page.slug === 'track-order') {
    return (
      <>
        <nav className="crumbs wrap" aria-label="Breadcrumb">
          <ol>
            <li>
              <Link to="/">Home</Link>
            </li>
            <li aria-current="page">Track your order</li>
          </ol>
        </nav>
        <section className="wrap">
          <div className="prose">
            <h1>Track your order</h1>
            <p>Enter your RAG order number (e.g. RAG-1234567) for a quick status update.</p>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const ono = new FormData(e.currentTarget).get('ono');
                setStatusMsg(ono);
              }}
              style={{ display: 'flex', gap: 10, maxWidth: 480, flexWrap: 'wrap', marginBottom: 16 }}
            >
              <input
                name="ono"
                required
                placeholder="RAG-1234567"
                style={{ flex: 1, height: 46, border: '1px solid var(--line)', borderRadius: 10, padding: '0 14px' }}
              />
              <button className="btn" type="submit">
                Track
              </button>
            </form>
            {statusMsg && (
              <div className="alert info">
                Live tracking will connect to our courier partner. For now,{' '}
                <a
                  className="link"
                  href={`https://wa.me/${config.whatsapp}?text=${encodeURIComponent(
                    `Order status for ${statusMsg}`
                  )}`}
                  rel="noopener noreferrer"
                >
                  ask on WhatsApp
                </a>{' '}
                for an instant update.
              </div>
            )}
          </div>
        </section>
      </>
    );
  }

  return <div dangerouslySetInnerHTML={{ __html: page.html }} />;
}
