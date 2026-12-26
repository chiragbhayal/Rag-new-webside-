const DEFAULT_API =
  typeof window !== 'undefined' && ['localhost', '127.0.0.1'].includes(window.location.hostname)
    ? 'http://localhost:5000/api/v1/public'
    : '/api/v1/public';

export const PUBLIC_API_BASE = (import.meta.env.VITE_PUBLIC_API_BASE || DEFAULT_API).replace(/\/$/, '');

// Live Rag-new-api public base (products, categories, customer reviews)
const DEFAULT_RAG_API =
  typeof window !== 'undefined' && ['localhost', '127.0.0.1'].includes(window.location.hostname)
    ? 'http://localhost:3005/public/v1'
    : 'https://api.ragnutrition.in/public/v1';

export const RAG_API_BASE = (import.meta.env.VITE_RAG_API_BASE || DEFAULT_RAG_API).replace(/\/$/, '');

const SERVER_DOWN_STATUSES = new Set([502, 503, 504]);

export function reportServerStatus(online, reason = '') {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(
    new CustomEvent('rag:server-status', {
      detail: { online: Boolean(online), reason },
    })
  );
}

export async function ragPublicFetch(path, options = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), options.timeoutMs || 8000);
  try {
    const res = await fetch(`${RAG_API_BASE}${path}`, {
      ...options,
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers || {}),
      },
    });
    if (SERVER_DOWN_STATUSES.has(res.status)) {
      reportServerStatus(false, `http-${res.status}`);
      const err = new Error('Website is currently under maintenance. Please try again shortly.');
      err.status = res.status;
      err.isServerDown = true;
      throw err;
    }
    reportServerStatus(true);
    const json = await res.json().catch(() => ({}));
    if (!res.ok) {
      const err = new Error(json?.message || `Request failed (${res.status})`);
      err.status = res.status;
      throw err;
    }
    return json;
  } catch (err) {
    // Only treat genuine network outages / timeouts / 502-504 as maintenance (never 4xx or app errors)
    if (err?.isServerDown || err?.name === 'AbortError' || err instanceof TypeError) {
      reportServerStatus(false, err?.name === 'AbortError' ? 'timeout' : 'network');
      const downErr = new Error('Website is currently under maintenance. Please try again shortly.');
      downErr.isServerDown = true;
      throw downErr;
    }
    throw err;
  } finally {
    clearTimeout(timer);
  }
}

export async function publicFetch(path, options = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), options.timeoutMs || 6000);
  try {
    const res = await fetch(`${PUBLIC_API_BASE}${path}`, {
      ...options,
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers || {}),
      },
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) {
      const err = new Error(json?.message || `Request failed (${res.status})`);
      err.status = res.status;
      throw err;
    }
    return json;
  } finally {
    clearTimeout(timer);
  }
}

export function getVisitorId() {
  try {
    let id = localStorage.getItem('rag-visitor-id');
    if (!id) {
      id = `v-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
      localStorage.setItem('rag-visitor-id', id);
    }
    return id;
  } catch {
    return '';
  }
}
