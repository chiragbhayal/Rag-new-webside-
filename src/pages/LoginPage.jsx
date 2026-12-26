import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { Breadcrumbs } from '../components/SharedSections';
import { Icon } from '../components/Icons';

export function LoginPage() {
  const { user, loginUser, registerUser, logoutUser, itemCount } = useStore();
  const navigate = useNavigate();

  const [mode, setMode] = useState('signin'); // 'signin' | 'signup'
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState('');
  const [remember, setRemember] = useState(true);

  const [loginForm, setLoginForm] = useState({ identifier: '', password: '' });
  const [signupForm, setSignupForm] = useState({
    name: '',
    phone: '',
    email: '',
    password: ''
  });

  const switchMode = (next) => {
    setMode(next);
    setError('');
    setShowPw(false);
  };

  const onSignIn = (e) => {
    e.preventDefault();
    setError('');
    if (!loginForm.identifier.trim() || !loginForm.password) {
      setError('Please enter your email/phone and password.');
      return;
    }
    const res = loginUser(loginForm);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    navigate('/');
  };

  const onSignUp = (e) => {
    e.preventDefault();
    setError('');
    if (signupForm.name.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(signupForm.email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (signupForm.password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    const res = registerUser(signupForm);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    navigate('/');
  };

  if (user) {
    const first = user.name.split(' ')[0];
    return (
      <>
        <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'My Account' }]} />
        <section className="wrap" style={{ paddingBottom: 56 }}>
          <div className="auth-acct">
            <div className="auth-avatar">{first.slice(0, 1).toUpperCase()}</div>
            <h1>Welcome back, {first}!</h1>
            <p className="auth-acct-meta">
              {user.email}
              {user.phone ? ` · ${user.phone}` : ''}
            </p>
            <div className="auth-acct-links">
              <Link className="btn gold" to="/shop">
                Continue shopping
              </Link>
              <Link className="btn ghost" to="/cart">
                View basket ({itemCount})
              </Link>
              <Link className="btn ghost" to="/track-order">
                Track order
              </Link>
            </div>
            <button type="button" className="auth-logout" onClick={logoutUser}>
              Sign out
            </button>
          </div>
        </section>
      </>
    );
  }

  return (
    <>
      <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: mode === 'signin' ? 'Sign In' : 'Create Account' }]} />

      <section className="wrap" style={{ paddingBottom: 56 }}>
        <div className="auth-wrap">
          <aside className="auth-brand">
            <div className="auth-logo">
              <img src="/assets/rag-logo.png" alt="RAG Nutrition" width="150" height="54" />
            </div>
            <span className="eyebrow">RAG Strength &amp; Nutrition</span>
            <h2>Built for strength. Made for results.</h2>
            <p>
              Sign in to save your details, reorder your favourite stacks faster, and stay updated
              on new launches and member offers.
            </p>

            <ul className="auth-perks">
              <li>
                <span className="auth-pic">
                  <Icon name="truck" />
                </span>
                <div>
                  <b>Faster checkout</b>
                  <span>Keep delivery details handy for quick orders</span>
                </div>
              </li>
              <li>
                <span className="auth-pic">
                  <Icon name="gift" />
                </span>
                <div>
                  <b>Member offers</b>
                  <span>Use code WELCOME10 for 10% off your first order</span>
                </div>
              </li>
              <li>
                <span className="auth-pic">
                  <Icon name="shield" />
                </span>
                <div>
                  <b>100% authentic</b>
                  <span>FSSAI registered, sealed &amp; batch-coded products</span>
                </div>
              </li>
            </ul>

            <div className="auth-note">
              Demo preview: accounts are stored locally in your browser until backend auth is
              connected.
            </div>
          </aside>

          <div className="auth-card">
            <div className="auth-tabs" role="tablist" aria-label="Account mode">
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'signin'}
                className={mode === 'signin' ? 'on' : ''}
                onClick={() => switchMode('signin')}
              >
                Sign In
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'signup'}
                className={mode === 'signup' ? 'on' : ''}
                onClick={() => switchMode('signup')}
              >
                Create Account
              </button>
            </div>

            {mode === 'signin' ? (
              <form className="auth-form" onSubmit={onSignIn} noValidate>
                <h1>Welcome back</h1>
                <p className="auth-sub">Enter your email or phone to access your account.</p>

                <div className="field">
                  <label htmlFor="li-id">Email or Phone *</label>
                  <input
                    id="li-id"
                    type="text"
                    placeholder="you@example.com or 9876543210"
                    value={loginForm.identifier}
                    onChange={(e) => setLoginForm((p) => ({ ...p, identifier: e.target.value }))}
                    autoComplete="username"
                  />
                </div>

                <div className="field">
                  <label htmlFor="li-pw">Password *</label>
                  <div className="pw-wrap">
                    <input
                      id="li-pw"
                      type={showPw ? 'text' : 'password'}
                      placeholder="Enter your password"
                      value={loginForm.password}
                      onChange={(e) => setLoginForm((p) => ({ ...p, password: e.target.value }))}
                      autoComplete="current-password"
                    />
                    <button
                      type="button"
                      className="pw-eye"
                      aria-label={showPw ? 'Hide password' : 'Show password'}
                      onClick={() => setShowPw((v) => !v)}
                    >
                      <Icon name={showPw ? 'eye-off' : 'eye'} />
                    </button>
                  </div>
                </div>

                <div className="auth-row">
                  <label className="auth-check">
                    <input
                      type="checkbox"
                      checked={remember}
                      onChange={(e) => setRemember(e.target.checked)}
                    />
                    <span>Remember me</span>
                  </label>
                  <Link className="link" to="/contact">
                    Need help?
                  </Link>
                </div>

                {error && <div className="alert err">{error}</div>}

                <button type="submit" className="btn gold block">
                  Sign In
                </button>

                <p className="auth-switch">
                  New to RAG?{' '}
                  <button type="button" onClick={() => switchMode('signup')}>
                    Create an account
                  </button>
                </p>
              </form>
            ) : (
              <form className="auth-form" onSubmit={onSignUp} noValidate>
                <h1>Create account</h1>
                <p className="auth-sub">Join RAG Nutrition in seconds — it&apos;s free.</p>

                <div className="fgrid">
                  <div className="field full">
                    <label htmlFor="su-name">Full name *</label>
                    <input
                      id="su-name"
                      type="text"
                      placeholder="Your full name"
                      value={signupForm.name}
                      onChange={(e) => setSignupForm((p) => ({ ...p, name: e.target.value }))}
                      autoComplete="name"
                    />
                  </div>
                  <div className="field full">
                    <label htmlFor="su-phone">Phone number</label>
                    <input
                      id="su-phone"
                      type="tel"
                      placeholder="+91 98765 43210"
                      value={signupForm.phone}
                      onChange={(e) => setSignupForm((p) => ({ ...p, phone: e.target.value }))}
                      autoComplete="tel"
                    />
                  </div>
                  <div className="field full">
                    <label htmlFor="su-email">Email address *</label>
                    <input
                      id="su-email"
                      type="email"
                      placeholder="you@example.com"
                      value={signupForm.email}
                      onChange={(e) => setSignupForm((p) => ({ ...p, email: e.target.value }))}
                      autoComplete="email"
                    />
                  </div>
                  <div className="field full">
                    <label htmlFor="su-pw">Password *</label>
                    <div className="pw-wrap">
                      <input
                        id="su-pw"
                        type={showPw ? 'text' : 'password'}
                        placeholder="Minimum 6 characters"
                        value={signupForm.password}
                        onChange={(e) => setSignupForm((p) => ({ ...p, password: e.target.value }))}
                        autoComplete="new-password"
                      />
                      <button
                        type="button"
                        className="pw-eye"
                        aria-label={showPw ? 'Hide password' : 'Show password'}
                        onClick={() => setShowPw((v) => !v)}
                      >
                        <Icon name={showPw ? 'eye-off' : 'eye'} />
                      </button>
                    </div>
                  </div>
                </div>

                {error && <div className="alert err">{error}</div>}

                <button type="submit" className="btn gold block" style={{ marginTop: 14 }}>
                  Create Account
                </button>

                <p className="auth-switch">
                  Already have an account?{' '}
                  <button type="button" onClick={() => switchMode('signin')}>
                    Sign in
                  </button>
                </p>
              </form>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
