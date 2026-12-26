import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { Breadcrumbs } from '../components/SharedSections';
import { AccountDashboard } from '../components/AccountDashboard';
import { Icon } from '../components/Icons';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function getSafeNextPath(raw) {
  const val = String(raw || '').trim();
  return /^\/(?!\/)/.test(val) ? val : '/';
}

export function LoginPage() {
  const { user, loginUser, registerUser, logoutUser, requestPasswordReset, resetCustomerPassword, itemCount } = useStore();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const nextPath = getSafeNextPath(searchParams.get('next'));
  const needsLoginForCheckout = nextPath === '/checkout';

  const [mode, setMode] = useState('signin'); // 'signin' | 'signup' | 'forgot'
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  const [remember, setRemember] = useState(true);

  const [loginForm, setLoginForm] = useState({ identifier: '', password: '' });
  const [signupForm, setSignupForm] = useState({
    name: '',
    phone: '',
    email: '',
    password: ''
  });
  const [forgotStep, setForgotStep] = useState('request'); // 'request' | 'verify'
  const [forgotIdentifier, setForgotIdentifier] = useState('');
  const [resetChallenge, setResetChallenge] = useState(null); // { challengeId, maskedEmail, devOtp? }
  const [resetForm, setResetForm] = useState({ otp: '', newPassword: '', confirmPassword: '' });
  const [resendCooldown, setResendCooldown] = useState(0);

  useEffect(() => {
    if (resendCooldown <= 0) return undefined;
    const t = setTimeout(() => setResendCooldown((s) => Math.max(0, s - 1)), 1000);
    return () => clearTimeout(t);
  }, [resendCooldown]);

  const switchMode = (next) => {
    setMode(next);
    setError('');
    setNotice('');
    setShowPw(false);
    if (next === 'forgot') {
      setForgotStep('request');
      setForgotIdentifier((prev) => prev || loginForm.identifier);
      setResetChallenge(null);
      setResetForm({ otp: '', newPassword: '', confirmPassword: '' });
      setResendCooldown(0);
    }
  };

  const onSignIn = async (e) => {
    e.preventDefault();
    if (busy) return;
    setError('');
    const email = loginForm.identifier.trim().toLowerCase();
    if (!email || !loginForm.password) {
      setError('Please enter your email address and password.');
      return;
    }
    if (!EMAIL_RE.test(email)) {
      setError('Please enter a valid email address.');
      return;
    }
    setBusy(true);
    try {
      const res = await loginUser({ identifier: email, password: loginForm.password });
      if (!res.ok) {
        setError(res.error);
        return;
      }
      navigate(nextPath);
    } finally {
      setBusy(false);
    }
  };

  const onSignUp = async (e) => {
    e.preventDefault();
    if (busy) return;
    setError('');
    setNotice('');
    if (signupForm.name.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (!EMAIL_RE.test(signupForm.email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (signupForm.password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    setBusy(true);
    try {
      const res = await registerUser(signupForm);
      if (!res.ok) {
        setError(res.error);
        return;
      }
      navigate(nextPath);
    } finally {
      setBusy(false);
    }
  };

  const sendResetCode = async (targetIdentifier) => {
    setError('');
    setNotice('');
    const email = String(targetIdentifier || '').trim().toLowerCase();
    if (!email) {
      setError('Please enter your registered email address.');
      return;
    }
    if (!EMAIL_RE.test(email)) {
      setError('Please enter a valid email address.');
      return;
    }
    setBusy(true);
    try {
      const res = await requestPasswordReset(email);
      if (!res.ok) {
        setError(res.error);
        return;
      }
      const data = res.data || {};
      if (data.challengeId) {
        setResetChallenge({
          challengeId: data.challengeId,
          maskedEmail: data.maskedEmail || '',
          ...(import.meta.env.DEV && data.devOtp ? { devOtp: data.devOtp } : {}),
        });
        setResendCooldown(Number(data.resendAfter) || 30);
        setForgotStep('verify');
        setNotice(
          data.maskedEmail
            ? `A 6-digit reset code was sent to ${data.maskedEmail}.`
            : res.message
        );
      } else {
        setNotice(res.message);
      }
    } finally {
      setBusy(false);
    }
  };

  const onForgotRequest = async (e) => {
    e.preventDefault();
    if (busy) return;
    await sendResetCode(forgotIdentifier);
  };

  const onResetSubmit = async (e) => {
    e.preventDefault();
    if (busy) return;
    setError('');
    setNotice('');
    const otp = String(resetForm.otp || '').replace(/\D/g, '');
    if (otp.length !== 6) {
      setError('Please enter the 6-digit code sent to your email.');
      return;
    }
    if (resetForm.newPassword.length < 6) {
      setError('New password must be at least 6 characters.');
      return;
    }
    if (resetForm.newPassword !== resetForm.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    setBusy(true);
    try {
      const res = await resetCustomerPassword({
        challengeId: resetChallenge?.challengeId,
        otp,
        newPassword: resetForm.newPassword,
      });
      if (!res.ok) {
        setError(res.error);
        return;
      }
      setLoginForm({ identifier: forgotIdentifier.trim().toLowerCase(), password: '' });
      setResetChallenge(null);
      setResetForm({ otp: '', newPassword: '', confirmPassword: '' });
      setForgotStep('request');
      setShowPw(false);
      setMode('signin');
      setNotice(res.message);
    } finally {
      setBusy(false);
    }
  };

  if (user) {
    return <AccountDashboard />;
  }

  return (
    <>
      <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: mode === 'signin' ? 'Sign In' : mode === 'signup' ? 'Create Account' : 'Reset Password' }]} />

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
              Your account is synced securely with RAG Nutrition so orders and support stay linked.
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

            {needsLoginForCheckout && mode !== 'forgot' && (
              <div className="alert ok" style={{ marginBottom: 16 }}>
                Please sign in or create an account to continue to checkout.
              </div>
            )}

            {mode === 'signin' ? (
              <form className="auth-form" onSubmit={onSignIn} noValidate>
                <h1>Welcome back</h1>
                <p className="auth-sub">Enter your email address to access your account.</p>

                <div className="field">
                  <label htmlFor="li-id">Email address *</label>
                  <input
                    id="li-id"
                    type="email"
                    placeholder="you@example.com"
                    value={loginForm.identifier}
                    onChange={(e) => setLoginForm((p) => ({ ...p, identifier: e.target.value }))}
                    autoComplete="email"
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
                  <button type="button" className="auth-forgot" onClick={() => switchMode('forgot')}>
                    Forgot password?
                  </button>
                </div>

                {notice && <div className="alert ok">{notice}</div>}
                {error && <div className="alert err">{error}</div>}

                <button type="submit" className="btn gold block" disabled={busy}>
                  {busy ? 'Signing in...' : 'Sign In'}
                </button>

                <p className="auth-switch">
                  New to RAG?{' '}
                  <button type="button" onClick={() => switchMode('signup')}>
                    Create an account
                  </button>
                </p>
              </form>
            ) : mode === 'forgot' ? (
              forgotStep === 'request' ? (
                <form className="auth-form" onSubmit={onForgotRequest} noValidate>
                  <h1>Reset password</h1>
                  <p className="auth-sub">Enter your registered email address and we&apos;ll send a 6-digit code.</p>

                  <div className="field">
                    <label htmlFor="fp-id">Email address *</label>
                    <input
                      id="fp-id"
                      type="email"
                      placeholder="you@example.com"
                      value={forgotIdentifier}
                      onChange={(e) => setForgotIdentifier(e.target.value)}
                      autoComplete="email"
                    />
                  </div>

                  {notice && <div className="alert ok">{notice}</div>}
                  {error && <div className="alert err">{error}</div>}

                  <button type="submit" className="btn gold block" disabled={busy}>
                    {busy ? 'Sending code...' : 'Send reset code'}
                  </button>

                  <p className="auth-switch">
                    Remembered your password?{' '}
                    <button type="button" onClick={() => switchMode('signin')}>
                      Back to Sign In
                    </button>
                  </p>
                </form>
              ) : (
                <form className="auth-form" onSubmit={onResetSubmit} noValidate>
                  <h1>Set new password</h1>
                  <p className="auth-sub">
                    Enter the 6-digit code sent to <b>{resetChallenge?.maskedEmail || 'your email'}</b> and choose a new password.
                  </p>

                  {import.meta.env.DEV && resetChallenge?.devOtp && (
                    <div className="auth-dev-otp">
                      <span>Dev OTP: <b>{resetChallenge.devOtp}</b></span>
                      <button
                        type="button"
                        className="auth-resend"
                        onClick={() => setResetForm((p) => ({ ...p, otp: resetChallenge.devOtp }))}
                      >
                        Fill code
                      </button>
                    </div>
                  )}

                  <div className="field">
                    <label htmlFor="rp-otp">6-digit code *</label>
                    <input
                      id="rp-otp"
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      className="auth-otp-input"
                      placeholder="000000"
                      value={resetForm.otp}
                      onChange={(e) => setResetForm((p) => ({ ...p, otp: e.target.value.replace(/\D/g, '').slice(0, 6) }))}
                      autoComplete="one-time-code"
                    />
                  </div>

                  <div className="field">
                    <label htmlFor="rp-pw">New password *</label>
                    <div className="pw-wrap">
                      <input
                        id="rp-pw"
                        type={showPw ? 'text' : 'password'}
                        placeholder="Minimum 6 characters"
                        value={resetForm.newPassword}
                        onChange={(e) => setResetForm((p) => ({ ...p, newPassword: e.target.value }))}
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

                  <div className="field">
                    <label htmlFor="rp-cpw">Confirm password *</label>
                    <input
                      id="rp-cpw"
                      type={showPw ? 'text' : 'password'}
                      placeholder="Re-enter new password"
                      value={resetForm.confirmPassword}
                      onChange={(e) => setResetForm((p) => ({ ...p, confirmPassword: e.target.value }))}
                      autoComplete="new-password"
                    />
                  </div>

                  <div className="auth-row">
                    <button
                      type="button"
                      className="auth-resend"
                      disabled={busy || resendCooldown > 0}
                      onClick={() => sendResetCode(forgotIdentifier)}
                    >
                      {resendCooldown > 0 ? `Resend code in ${resendCooldown}s` : 'Resend code'}
                    </button>
                    <button type="button" className="auth-forgot" onClick={() => setForgotStep('request')}>
                      Change account
                    </button>
                  </div>

                  {notice && <div className="alert ok">{notice}</div>}
                  {error && <div className="alert err">{error}</div>}

                  <button type="submit" className="btn gold block" disabled={busy}>
                    {busy ? 'Updating password...' : 'Reset password'}
                  </button>

                  <p className="auth-switch">
                    <button type="button" onClick={() => switchMode('signin')}>
                      Back to Sign In
                    </button>
                  </p>
                </form>
              )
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

                <button type="submit" className="btn gold block" style={{ marginTop: 14 }} disabled={busy}>
                  {busy ? 'Creating account...' : 'Create Account'}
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
