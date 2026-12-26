import React, { useState } from 'react';
import { Link } from 'react-router-dom';

const STORAGE_KEY = 'rag-cookie-consent';

function readConsent() {
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

export function CookieBanner() {
  const [visible, setVisible] = useState(() => !readConsent());

  if (!visible) return null;

  const save = (choice) => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ choice, at: new Date().toISOString() })
      );
    } catch {
      // ignore storage errors
    }
    setVisible(false);
  };

  return (
    <div className="ckbar" role="dialog" aria-live="polite" aria-label="Cookie preferences">
      <div className="cktext">
        <span className="ckicon" aria-hidden="true">
          🍪
        </span>
        <p>
          We use cookies and browser storage to remember your basket, currency preference and
          improve your shopping experience. No personal details are saved unless you place an order
          or contact us.{' '}
          <Link to="/privacy-policy">Read our Privacy &amp; Cookie Policy</Link>
        </p>
      </div>
      <div className="ckbtns">
        <button type="button" className="btn ghost sm" onClick={() => save('rejected')}>
          Reject All
        </button>
        <button type="button" className="btn gold sm" onClick={() => save('accepted')}>
          Accept All
        </button>
      </div>
    </div>
  );
}
