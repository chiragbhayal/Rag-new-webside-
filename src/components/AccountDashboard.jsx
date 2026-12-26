import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { Breadcrumbs } from './SharedSections';
import { Icon } from './Icons';
import { CustomSelect } from './CustomSelect';
import { ragPublicFetch, RAG_API_BASE, reportServerStatus } from '../lib/api';

const ADDRESS_LABELS = ['Home', 'Work', 'Other'];

const COUNTRY_OPTIONS = [
  { value: 'IN', label: 'India' },
  { value: 'AE', label: 'United Arab Emirates' },
  { value: 'US', label: 'United States' },
  { value: 'GB', label: 'United Kingdom' },
  { value: 'CA', label: 'Canada' },
  { value: 'AU', label: 'Australia' },
  { value: 'SG', label: 'Singapore' },
];

function emptyForm(user) {
  return {
    label: 'Home',
    name: user?.name || '',
    mobile: String(user?.phone || '').replace(/^\+?91/, '').replace(/\D/g, '').slice(-10),
    address_line_1: '',
    address_line_2: '',
    landmark: '',
    city: '',
    state: '',
    pin_code: '',
    country: 'IN',
    is_default: false,
  };
}

export function AccountDashboard() {
  const { user, logoutUser, updateUserSession, itemCount, config, showToast } = useStore();
  const [addresses, setAddresses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [avatarErr, setAvatarErr] = useState('');
  const fileInputRef = useRef(null);

  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(() => emptyForm(user));
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState('');

  const getToken = () => {
    try {
      return localStorage.getItem('rag-user-token') || '';
    } catch {
      return '';
    }
  };

  const loadAddresses = useCallback(async () => {
    const token = getToken();
    if (!token) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError('');
    try {
      const res = await ragPublicFetch('/customer-auth/addresses', {
        headers: { Authorization: `Bearer ${token}` },
      });
      setAddresses(Array.isArray(res?.data) ? res.data : []);
    } catch (err) {
      if (err?.status === 401) {
        logoutUser();
        return;
      }
      setError(err?.message || 'Unable to load saved addresses.');
    } finally {
      setLoading(false);
    }
  }, [logoutUser]);

  useEffect(() => {
    loadAddresses();
  }, [loadAddresses]);

  // Sync latest profile fields (including profile_image) from MongoDB on mount
  useEffect(() => {
    const token = getToken();
    if (!token) return;
    let active = true;
    ragPublicFetch('/customer-auth/me', { headers: { Authorization: `Bearer ${token}` } })
      .then((res) => {
        if (active && res?.data?.user) {
          updateUserSession(res.data.user);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [updateUserSession]);

  const onAvatarPick = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setAvatarErr('');

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setAvatarErr('Use JPG, PNG, or WEBP.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setAvatarErr('Max image size is 5 MB.');
      return;
    }

    const token = getToken();
    if (!token) {
      logoutUser();
      return;
    }

    setUploadingAvatar(true);
    try {
      const fd = new FormData();
      fd.append('image', file);
      const res = await fetch(`${RAG_API_BASE}/customer-auth/profile-image`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: fd,
      });
      if ([502, 503, 504].includes(res.status)) {
        reportServerStatus(false, `http-${res.status}`);
        throw new Error('Website is currently under maintenance. Please try again shortly.');
      }
      reportServerStatus(true);
      const json = await res.json().catch(() => ({}));
      if (res.status === 401) {
        logoutUser();
        return;
      }
      if (!res.ok) {
        throw new Error(json?.message || 'Upload failed.');
      }
      if (json?.data?.user) updateUserSession(json.data.user);
      else if (json?.data?.profile_image) updateUserSession({ profile_image: json.data.profile_image });
      showToast('Profile photo updated');
    } catch (err) {
      if (err instanceof TypeError) {
        reportServerStatus(false, 'network');
        setAvatarErr('Website is currently under maintenance. Please try again shortly.');
      } else {
        setAvatarErr(err?.message || 'Upload failed.');
      }
    } finally {
      setUploadingAvatar(false);
    }
  };

  const onAvatarRemove = async () => {
    const token = getToken();
    if (!token || uploadingAvatar) return;
    setAvatarErr('');
    setUploadingAvatar(true);
    try {
      const res = await ragPublicFetch('/customer-auth/profile-image', {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res?.data?.user) updateUserSession(res.data.user);
      else updateUserSession({ profile_image: '' });
      showToast('Profile photo removed');
    } catch (err) {
      setAvatarErr(err?.message || 'Could not remove photo.');
    } finally {
      setUploadingAvatar(false);
    }
  };

  const openAdd = () => {
    setEditingId(null);
    setForm({ ...emptyForm(user), is_default: addresses.length === 0 });
    setFormError('');
    setFormOpen(true);
  };

  const openEdit = (addr) => {
    setEditingId(addr.id);
    setForm({
      label: addr.label || 'Home',
      name: addr.name || '',
      mobile: addr.mobile || '',
      address_line_1: addr.address_line_1 || '',
      address_line_2: addr.address_line_2 || '',
      landmark: addr.landmark || '',
      city: addr.city || '',
      state: addr.state || '',
      pin_code: addr.pin_code || '',
      country: addr.country || 'IN',
      is_default: Boolean(addr.is_default),
    });
    setFormError('');
    setFormOpen(true);
  };

  const closeForm = () => {
    setFormOpen(false);
    setEditingId(null);
    setFormError('');
  };

  const onSave = async (e) => {
    e.preventDefault();
    if (saving) return;
    setFormError('');
    if (form.name.trim().length < 2) {
      setFormError('Please enter the recipient full name.');
      return;
    }
    const cleanPhone = String(form.mobile || '').replace(/\D/g, '');
    if (form.country === 'IN') {
      const p10 = cleanPhone.length > 10 && cleanPhone.startsWith('91') ? cleanPhone.slice(2) : cleanPhone;
      if (!/^[6-9]\d{9}$/.test(p10)) {
        setFormError('Please enter a valid 10-digit Indian mobile number.');
        return;
      }
      if (!/^\d{6}$/.test(form.pin_code.trim())) {
        setFormError('Please enter a valid 6-digit PIN code.');
        return;
      }
    }
    if (form.address_line_1.trim().length < 5) {
      setFormError('Please enter the street address.');
      return;
    }
    if (form.city.trim().length < 2 || form.state.trim().length < 2) {
      setFormError('Please enter both city and state.');
      return;
    }

    const token = getToken();
    if (!token) {
      logoutUser();
      return;
    }

    setSaving(true);
    try {
      const path = editingId ? `/customer-auth/addresses/${editingId}` : '/customer-auth/addresses';
      const method = editingId ? 'PUT' : 'POST';
      await ragPublicFetch(path, {
        method,
        headers: { Authorization: `Bearer ${token}` },
        body: JSON.stringify(form),
      });
      showToast(editingId ? 'Address updated' : 'Address saved');
      closeForm();
      await loadAddresses();
    } catch (err) {
      if (err?.status === 401) {
        logoutUser();
        return;
      }
      setFormError(err?.message || 'Could not save address. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const onSetDefault = async (id) => {
    const token = getToken();
    if (!token || busyId) return;
    setBusyId(id);
    try {
      await ragPublicFetch(`/customer-auth/addresses/${id}/default`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token}` },
      });
      showToast('Default address updated');
      await loadAddresses();
    } catch (err) {
      setError(err?.message || 'Could not update default address.');
    } finally {
      setBusyId('');
    }
  };

  const onDelete = async (id) => {
    const token = getToken();
    if (!token || busyId) return;
    setBusyId(id);
    try {
      await ragPublicFetch(`/customer-auth/addresses/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      showToast('Address removed');
      if (editingId === id) closeForm();
      await loadAddresses();
    } catch (err) {
      setError(err?.message || 'Could not remove address.');
    } finally {
      setBusyId('');
    }
  };

  const fullName = String(user?.name || 'Member').trim();
  const firstName = fullName.split(' ')[0];
  const initials = fullName
    .split(/\s+/)
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <>
      <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'My Account' }]} />

      <section className="wrap ac-page">
        <div className="ac-shell">
          {/* Left Profile & Navigation Card */}
          <aside className="ac-side">
            <div className="ac-profile-hero">
              <div className="ac-avatar-wrap">
                <button
                  type="button"
                  className={`ac-avatar-btn${uploadingAvatar ? ' busy' : ''}`}
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploadingAvatar}
                  aria-label="Upload profile photo"
                  title="Change profile photo"
                >
                  {user.profile_image ? (
                    <img src={user.profile_image} alt={fullName} />
                  ) : (
                    <span>{initials || 'R'}</span>
                  )}
                  <span className="ac-avatar-cam" aria-hidden="true">
                    {uploadingAvatar ? (
                      <span className="ac-spin" />
                    ) : (
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z" />
                        <circle cx="12" cy="13" r="3" />
                      </svg>
                    )}
                  </span>
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  style={{ display: 'none' }}
                  onChange={onAvatarPick}
                />
              </div>
              {user.profile_image && (
                <button
                  type="button"
                  className="ac-avatar-remove"
                  onClick={onAvatarRemove}
                  disabled={uploadingAvatar}
                >
                  Remove photo
                </button>
              )}
              {avatarErr && <p className="ac-avatar-err">{avatarErr}</p>}
              <h1>{fullName}</h1>
              <p>{user.email}</p>
              {user.phone && <p className="ac-phone">{user.phone}</p>}
            </div>

            <div className="ac-quick-stats">
              <div>
                <strong>{addresses.length}</strong>
                <span>Addresses</span>
              </div>
              <div>
                <strong>{itemCount}</strong>
                <span>In Basket</span>
              </div>
            </div>

            <nav className="ac-nav" aria-label="Account sections">
              <span className="ac-nav-item active">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0Z" />
                  <circle cx="12" cy="10" r="3" />
                </svg>
                Saved Addresses
              </span>
              <Link className="ac-nav-item" to="/track-order">
                <Icon name="truck" />
                My Orders &amp; Tracking
              </Link>
              <Link className="ac-nav-item" to="/cart">
                <Icon name="bag" />
                My Basket ({itemCount})
              </Link>
              <Link className="ac-nav-item" to="/shop">
                <Icon name="right" />
                Continue Shopping
              </Link>
            </nav>

            <button type="button" className="ac-logout-btn" onClick={logoutUser}>
              Sign out
            </button>
          </aside>

          {/* Right Main Content */}
          <div className="ac-main">
            <div className="ac-panel">
              <div className="ac-panel-head">
                <div>
                  <span className="eyebrow">Welcome back, {firstName}</span>
                  <h2>Saved addresses</h2>
                  <p>Save your delivery addresses once and auto-fill checkout in a single tap.</p>
                </div>
                {!formOpen && (
                  <button type="button" className="btn sm" onClick={openAdd}>
                    + Add address
                  </button>
                )}
              </div>

              {error && <div className="alert err" style={{ marginBottom: 14 }}>{error}</div>}

              {formOpen && (
                <form className="ac-form" onSubmit={onSave} noValidate>
                  <div className="ac-form-head">
                    <h3>{editingId ? 'Edit address' : 'Add new address'}</h3>
                    <button type="button" className="ac-link-btn" onClick={closeForm}>
                      Cancel
                    </button>
                  </div>

                  <div className="ac-label-row" role="radiogroup" aria-label="Address label">
                    {ADDRESS_LABELS.map((lbl) => (
                      <button
                        key={lbl}
                        type="button"
                        role="radio"
                        aria-checked={form.label === lbl}
                        className={`chip${form.label === lbl ? ' on' : ''}`}
                        onClick={() => setForm((p) => ({ ...p, label: lbl }))}
                      >
                        {lbl}
                      </button>
                    ))}
                  </div>

                  <div className="fgrid">
                    <div className="field">
                      <label htmlFor="ac-name">Recipient full name *</label>
                      <input
                        id="ac-name"
                        value={form.name}
                        onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                        placeholder="Full name"
                      />
                    </div>
                    <div className="field">
                      <label htmlFor="ac-phone">Phone number *</label>
                      <input
                        id="ac-phone"
                        type="tel"
                        value={form.mobile}
                        onChange={(e) => setForm((p) => ({ ...p, mobile: e.target.value }))}
                        placeholder={form.country === 'IN' ? '9876543210' : '+1 555 000 0000'}
                      />
                    </div>
                    <div className="field full">
                      <label htmlFor="ac-a1">Address line 1 *</label>
                      <input
                        id="ac-a1"
                        value={form.address_line_1}
                        onChange={(e) => setForm((p) => ({ ...p, address_line_1: e.target.value }))}
                        placeholder="House / flat no., building, street"
                      />
                    </div>
                    <div className="field">
                      <label htmlFor="ac-a2">Address line 2 (optional)</label>
                      <input
                        id="ac-a2"
                        value={form.address_line_2}
                        onChange={(e) => setForm((p) => ({ ...p, address_line_2: e.target.value }))}
                        placeholder="Area, colony, sector"
                      />
                    </div>
                    <div className="field">
                      <label htmlFor="ac-lm">Landmark (optional)</label>
                      <input
                        id="ac-lm"
                        value={form.landmark}
                        onChange={(e) => setForm((p) => ({ ...p, landmark: e.target.value }))}
                        placeholder="Near temple, mall, etc."
                      />
                    </div>
                    <div className="field">
                      <label htmlFor="ac-city">City *</label>
                      <input
                        id="ac-city"
                        value={form.city}
                        onChange={(e) => setForm((p) => ({ ...p, city: e.target.value }))}
                        placeholder="Surat"
                      />
                    </div>
                    <div className="field">
                      <label htmlFor="ac-state">State / Province *</label>
                      <input
                        id="ac-state"
                        value={form.state}
                        onChange={(e) => setForm((p) => ({ ...p, state: e.target.value }))}
                        placeholder="Gujarat"
                      />
                    </div>
                    <div className="field">
                      <label htmlFor="ac-pin">{form.country === 'IN' ? 'PIN code *' : 'Postal code *'}</label>
                      <input
                        id="ac-pin"
                        value={form.pin_code}
                        onChange={(e) => setForm((p) => ({ ...p, pin_code: e.target.value }))}
                        placeholder={form.country === 'IN' ? '394510' : 'Postal code'}
                      />
                    </div>
                    <div className="field">
                      <label htmlFor="ac-country">Country *</label>
                      <CustomSelect
                        id="ac-country"
                        name="country"
                        options={COUNTRY_OPTIONS}
                        value={form.country}
                        onChange={(v) => setForm((p) => ({ ...p, country: v }))}
                        searchable
                        searchPlaceholder="Search country…"
                      />
                    </div>
                  </div>

                  <label className="auth-check" style={{ marginTop: 6 }}>
                    <input
                      type="checkbox"
                      checked={form.is_default}
                      onChange={(e) => setForm((p) => ({ ...p, is_default: e.target.checked }))}
                    />
                    <span>Set as my default delivery address</span>
                  </label>

                  {formError && <div className="alert err" style={{ marginTop: 12 }}>{formError}</div>}

                  <div className="ac-form-actions">
                    <button type="submit" className="btn sm" disabled={saving}>
                      {saving ? 'Saving…' : editingId ? 'Update address' : 'Save address'}
                    </button>
                    <button type="button" className="btn ghost sm" onClick={closeForm}>
                      Cancel
                    </button>
                  </div>
                </form>
              )}

              {loading ? (
                <div className="to-loading">
                  <div className="to-skel" />
                </div>
              ) : addresses.length === 0 && !formOpen ? (
                <div className="ac-empty-addr">
                  <div className="oc-empty-ic">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0Z" />
                      <circle cx="12" cy="10" r="3" />
                    </svg>
                  </div>
                  <h3>No saved addresses yet</h3>
                  <p>Add your home or work address for faster checkout every time you order.</p>
                  <button type="button" className="btn sm" onClick={openAdd}>
                    Add your first address
                  </button>
                </div>
              ) : (
                <div className="ac-addr-grid">
                  {addresses.map((addr) => {
                    const formatted = [
                      addr.address_line_1,
                      addr.address_line_2,
                      addr.landmark ? `Near ${addr.landmark}` : '',
                      [addr.city, addr.state].filter(Boolean).join(', '),
                      addr.pin_code,
                      addr.country && addr.country !== 'IN' ? addr.country : 'India',
                    ]
                      .filter(Boolean)
                      .join(', ');
                    return (
                      <article className={`ac-addr-card${addr.is_default ? ' default' : ''}`} key={addr.id}>
                        <div className="ac-addr-top">
                          <span className="ac-tag">{addr.label || 'Home'}</span>
                          {addr.is_default && <span className="oc-pill paid">Default</span>}
                        </div>
                        <b>{addr.name}</b>
                        <span className="ac-addr-phone">{addr.mobile}</span>
                        <p>{formatted}</p>
                        <div className="ac-addr-actions">
                          <button type="button" onClick={() => openEdit(addr)} disabled={busyId === addr.id}>
                            Edit
                          </button>
                          {!addr.is_default && (
                            <button type="button" onClick={() => onSetDefault(addr.id)} disabled={busyId === addr.id}>
                              Set default
                            </button>
                          )}
                          <button
                            type="button"
                            className="danger"
                            onClick={() => onDelete(addr.id)}
                            disabled={busyId === addr.id}
                          >
                            {busyId === addr.id ? 'Removing…' : 'Delete'}
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Bottom Quick Action Cards */}
            <div className="ac-shortcuts">
              <Link className="ac-shortcut" to="/track-order">
                <div className="ac-sc-ic"><Icon name="truck" /></div>
                <div>
                  <b>Track your orders</b>
                  <span>View payment status, history &amp; delivery updates</span>
                </div>
                <Icon name="right" />
              </Link>
              <a
                className="ac-shortcut"
                href={`https://wa.me/${config.whatsapp}?text=${encodeURIComponent('Hi RAG, I need help with my account.')}`}
                rel="noopener noreferrer"
              >
                <div className="ac-sc-ic wa"><Icon name="wa" /></div>
                <div>
                  <b>Need help?</b>
                  <span>Chat with our support team on WhatsApp</span>
                </div>
                <Icon name="right" />
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
