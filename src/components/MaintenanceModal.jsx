import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useStore } from '../context/StoreContext';
import { RAG_API_BASE, reportServerStatus } from '../lib/api';
import { Icon } from './Icons';

export function MaintenanceModal() {
  const { config, catalogSource, reloadCatalog } = useStore();
  const [down, setDown] = useState(false);
  const [checking, setChecking] = useState(false);
  const downRef = useRef(false);
  downRef.current = down;

  const checkServer = useCallback(async () => {
    setChecking(true);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    try {
      const res = await fetch(`${RAG_API_BASE}/new-categories`, {
        method: 'GET',
        signal: controller.signal,
        cache: 'no-store',
      });
      if (![502, 503, 504].includes(res.status)) {
        reportServerStatus(true);
        if (downRef.current) {
          setDown(false);
          if (catalogSource !== 'live') {
            reloadCatalog();
          }
        }
        return true;
      }
      return false;
    } catch {
      return false;
    } finally {
      clearTimeout(timer);
      setChecking(false);
    }
  }, [catalogSource, reloadCatalog]);

  useEffect(() => {
    const onStatus = (e) => {
      const isOnline = Boolean(e?.detail?.online);
      if (isOnline) {
        if (downRef.current) {
          setDown(false);
          if (catalogSource !== 'live') reloadCatalog();
        }
      } else {
        setDown(true);
      }
    };
    window.addEventListener('rag:server-status', onStatus);
    return () => window.removeEventListener('rag:server-status', onStatus);
  }, [catalogSource, reloadCatalog]);

  // Lock page scroll while maintenance modal is active
  useEffect(() => {
    if (!down) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [down]);

  if (!down) return null;

  return (
    <div
      className="maint-overlay"
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="maint-title"
      aria-describedby="maint-desc"
    >
      <div className="maint-card">
        <div className="maint-brand">
          <img src="/assets/rag-logo.png" alt="RAG Nutrition" width="140" height="50" />
        </div>

        <div className="maint-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
            <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76Z" />
          </svg>
        </div>

        <span className="maint-eyebrow">Temporary Maintenance</span>
        <h2 id="maint-title">Website is Under Maintenance</h2>
        <p id="maint-desc">
          We are currently performing scheduled maintenance and our server is temporarily
          unavailable. We&apos;ll be back online shortly — thank you for your patience.
        </p>

        <div className="maint-actions">
          <button type="button" className="btn" onClick={checkServer} disabled={checking}>
            {checking ? 'Checking server…' : 'Retry now'}
          </button>
          <a
            className="btn ghost"
            href={`https://wa.me/${config.whatsapp}?text=${encodeURIComponent(
              'Hi RAG, the website shows under maintenance. Can you help me with an order?'
            )}`}
            rel="noopener noreferrer"
          >
            <Icon name="wa" />
            WhatsApp support
          </a>
        </div>

        <div className="maint-foot">
          <span className={`maint-dot${checking ? ' spin' : ''}`} />
          <span>
            {checking
              ? 'Checking server connection…'
              : 'Refresh the page or click Retry now when back online'}
          </span>
        </div>
      </div>
    </div>
  );
}
