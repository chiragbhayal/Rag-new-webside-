import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { Icon } from '../components/Icons';
import { Breadcrumbs } from '../components/SharedSections';
import { CustomSelect } from '../components/CustomSelect';
import { ragPublicFetch } from '../lib/api';

const CONTACT_TOPICS = ['Product advice', 'Order help', 'Bulk / gym order', 'Distribution'];

export function InfoPage({ page }) {
  const { config } = useStore();
  const [statusMsg, setStatusMsg] = useState('');
  const [verifyState, setVerifyState] = useState(null);
  const [verifying, setVerifying] = useState(false);
  const [topic, setTopic] = useState(CONTACT_TOPICS[0]);

  if (page.slug === 'contact') {
    return (
      <>
        <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Contact us' }]} />
        <section className="wrap" style={{ paddingBottom: 48 }}>
          <div className="lhead" style={{ marginBottom: 24 }}>
            <span className="eyebrow" style={{ marginBottom: 8 }}>
              Get in touch
            </span>
            <h1>Contact us</h1>
            <p>
              Questions about products, orders, bulk or gym supply? Reach our team directly — we
              usually reply within minutes on WhatsApp.
            </p>
          </div>

          <div className="ctgrid">
            <aside className="ctinfo">
              <h2>Direct support</h2>
              <p className="ctsub">
                Talk to a real person for product guidance, order updates or wholesale pricing.
              </p>

              <div className="ctlist">
                <a className="ctrow" href={`tel:${config.phoneE164}`}>
                  <span className="ctic">
                    <Icon name="chat" />
                  </span>
                  <div>
                    <small>Phone / WhatsApp</small>
                    <b>{config.phone}</b>
                  </div>
                </a>

                <a className="ctrow" href={`mailto:${config.email}`}>
                  <span className="ctic">
                    <Icon name="gift" />
                  </span>
                  <div>
                    <small>Email</small>
                    <b>{config.email}</b>
                  </div>
                </a>

                <div className="ctrow">
                  <span className="ctic">
                    <Icon name="truck" />
                  </span>
                  <div>
                    <small>Office &amp; Dispatch</small>
                    <b>{config.address}</b>
                  </div>
                </div>

                <div className="ctrow">
                  <span className="ctic">
                    <Icon name="shield" />
                  </span>
                  <div>
                    <small>Support hours</small>
                    <b>Mon – Sat · 10:00 AM – 7:00 PM IST</b>
                  </div>
                </div>
              </div>

              <div className="ctbtns">
                <a
                  className="btn gold"
                  href={`https://wa.me/${config.whatsapp}?text=${encodeURIComponent(
                    'Hi RAG, I need help!'
                  )}`}
                  rel="noopener noreferrer"
                >
                  <Icon name="wa" />
                  Chat on WhatsApp
                </a>
                <a className="btn outline-light" href={`tel:${config.phoneE164}`}>
                  Call now
                </a>
              </div>

              <div className="ctmeta">
                FSSAI Reg. {config.fssai} · GSTIN {config.gstin}
              </div>
            </aside>

            <div className="ctform">
              <h2>Send us a message</h2>
              <p className="ctformsub">
                Fill in the details below — we&apos;ll open WhatsApp with your message ready to
                send.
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
                    <label htmlFor="cn">Name *</label>
                    <input id="cn" name="Name" placeholder="Your full name" required />
                  </div>
                  <div className="field">
                    <label htmlFor="cp">Phone *</label>
                    <input id="cp" name="Phone" type="tel" placeholder="+91 98765 43210" required />
                  </div>
                  <div className="field full">
                    <label htmlFor="ce">Email</label>
                    <input id="ce" name="Email" type="email" placeholder="you@example.com" />
                  </div>
                  <div className="field full">
                    <label htmlFor="ct">Topic</label>
                    <CustomSelect
                      id="ct"
                      name="Topic"
                      options={CONTACT_TOPICS}
                      value={topic}
                      onChange={setTopic}
                      searchable
                      searchPlaceholder="Search topic…"
                    />
                  </div>
                  <div className="field full">
                    <label htmlFor="cm">Message *</label>
                    <textarea
                      id="cm"
                      name="Message"
                      rows={4}
                      placeholder="How can we help you?"
                      required
                    />
                  </div>
                </div>
                <button className="btn block" type="submit" style={{ marginTop: 18 }}>
                  <Icon name="wa" />
                  Send on WhatsApp
                </button>
                {statusMsg && (
                  <div className="alert ok" style={{ marginTop: 12 }}>
                    {statusMsg}
                  </div>
                )}
              </form>
            </div>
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
              onSubmit={async (e) => {
                e.preventDefault();
                const rawCode = String(new FormData(e.currentTarget).get('batch') || '').trim();
                if (!rawCode) return;
                setStatusMsg(rawCode);
                setVerifyState(null);
                setVerifying(true);
                try {
                  const res = await ragPublicFetch('/product-verify', {
                    method: 'POST',
                    body: JSON.stringify({ code: rawCode, source: 'authenticity-page' }),
                  });
                  const st = res?.data?.status;
                  if (st === 'genuine') {
                    setVerifyState({ ok: true, tone: 'ok', text: `Genuine RAG product verified! Code ${rawCode.toUpperCase()} is authentic.` });
                  } else if (st === 'repeat') {
                    const when = res?.data?.first_verified_at ? new Date(res.data.first_verified_at).toLocaleDateString('en-IN') : 'earlier';
                    setVerifyState({ ok: false, tone: 'info', text: `Code ${rawCode.toUpperCase()} is genuine, but it was already verified on ${when}. Contact us if you did not check it before.` });
                  } else if (st === 'blocked') {
                    setVerifyState({ ok: false, tone: 'err', text: `Code ${rawCode.toUpperCase()} has been withdrawn or blocked. Please contact support before using this pack.` });
                  } else {
                    setVerifyState({ ok: false, tone: 'info', text: `We could not find code "${rawCode}" in our sticker database.` });
                  }
                } catch (err) {
                  setVerifyState({ ok: false, tone: 'err', text: err?.message || 'Unable to verify right now. Please try again or contact WhatsApp.' });
                } finally {
                  setVerifying(false);
                }
              }}
              style={{ display: 'flex', gap: 10, maxWidth: 480, flexWrap: 'wrap', marginBottom: 16 }}
            >
              <input
                name="batch"
                required
                placeholder="Enter 6-character code or batch number"
                style={{ flex: 1, height: 46, border: '1px solid var(--line)', borderRadius: 10, padding: '0 14px' }}
              />
              <button className="btn" type="submit" disabled={verifying}>
                {verifying ? 'Checking…' : 'Verify'}
              </button>
            </form>
            {verifyState && (
              <div className={`alert ${verifyState.tone}`}>
                {verifyState.text}{' '}
                {!verifyState.ok && (
                  <>
                    Need manual confirmation?{' '}
                    <a
                      className="link"
                      href={`https://wa.me/${config.whatsapp}?text=${encodeURIComponent(
                        `Please verify batch/code ${statusMsg}`
                      )}`}
                      rel="noopener noreferrer"
                    >
                      Send it on WhatsApp
                    </a>
                    .
                  </>
                )}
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
