import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  Mail,
  RefreshCw,
  ShieldCheck,
  User,
  X,
} from 'lucide-react';
import { useAuth, validatePasswordStrength } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { formatINR } from '../lib/format';

export default function CustomerLoginModal() {
  const {
    user,
    isVerifiedUser,
    signInWithGoogle,
    signInWithEmail,
    signUpWithEmail,
    resendVerificationEmail,
    reloadUser,
    resetPassword,
    logout,
    authError,
    clearAuthError,
  } = useAuth();
  const { loginModalOpen, pendingProduct, closeLoginModal } = useCart();

  const [mode, setMode] = useState('signin'); // 'signin' | 'signup' | 'reset'
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [infoMsg, setInfoMsg] = useState('');
  const [busy, setBusy] = useState(false);

  const strength = validatePasswordStrength(password);

  useEffect(() => {
    if (!loginModalOpen) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') closeLoginModal();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [loginModalOpen, closeLoginModal]);

  if (!loginModalOpen) return null;

  const needsVerification = Boolean(user && !isVerifiedUser);

  async function handleGoogle() {
    setBusy(true);
    setInfoMsg('');
    try {
      await signInWithGoogle();
    } catch {
      // authError is already set in AuthContext
    } finally {
      setBusy(false);
    }
  }

  async function handleEmailSubmit(e) {
    e.preventDefault();
    setInfoMsg('');
    if (!email.trim()) return;
    if (mode !== 'reset' && !password) return;
    setBusy(true);
    try {
      if (mode === 'reset') {
        await resetPassword(email);
        setInfoMsg('Password reset link sent! Check your inbox (and spam folder).');
      } else if (mode === 'signup') {
        await signUpWithEmail(name, email, password);
        setInfoMsg('Verification email sent! Please verify your inbox to continue.');
      } else {
        await signInWithEmail(email, password);
      }
    } catch {
      // authError is already set in AuthContext
    } finally {
      setBusy(false);
    }
  }

  async function handleCheckVerification() {
    setBusy(true);
    setInfoMsg('');
    try {
      const updated = await reloadUser();
      if (updated && !updated.emailVerified) {
        setInfoMsg('Email is not verified yet. Please click the link we sent to your inbox.');
      }
    } catch {
      // authError set
    } finally {
      setBusy(false);
    }
  }

  async function handleResend() {
    setBusy(true);
    setInfoMsg('');
    try {
      await resendVerificationEmail();
      setInfoMsg('Fresh verification email sent! Check your inbox.');
    } catch {
      // authError set
    } finally {
      setBusy(false);
    }
  }

  function switchMode(nextMode) {
    setMode(nextMode);
    setInfoMsg('');
    clearAuthError?.();
  }

  return (
    <div
      className="customer-auth-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="customer-auth-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) closeLoginModal();
      }}
    >
      <div className="customer-auth-modal">
        <button
          type="button"
          className="customer-auth-close"
          onClick={closeLoginModal}
          aria-label="Close sign-in dialog"
          id="customer-auth-close"
        >
          <X size={18} />
        </button>

        <div className="customer-auth-header">
          <span className="eyebrow">COLLECTOR ACCESS</span>
          <h2 id="customer-auth-title" className="customer-auth-title">
            {needsVerification
              ? 'Verify Your Email'
              : mode === 'reset'
                ? 'Reset Your Password'
                : mode === 'signin'
                  ? 'Sign In to Add to Cart'
                  : 'Create Collector Account'}
          </h2>
          <p className="muted" style={{ fontSize: '0.88rem' }}>
            {needsVerification
              ? `We sent a verification link to ${user?.email}. Verify once to protect your account and reserve stock.`
              : mode === 'reset'
                ? 'Enter your account email and we will send you a secure password reset link.'
                : 'Sign in once to reserve models in your cart and speed through checkout.'}
          </p>
        </div>

        {pendingProduct && (
          <div className="customer-auth-product">
            <img
              src={pendingProduct.images?.[0] || '/images/cat-hypercar.jpg'}
              alt={pendingProduct.name}
            />
            <div style={{ minWidth: 0, flex: 1 }}>
              <div className="customer-auth-product-name">{pendingProduct.name}</div>
              <div className="muted" style={{ fontSize: '0.78rem' }}>
                {pendingProduct.brand} · {formatINR(pendingProduct.priceInr)}
              </div>
            </div>
          </div>
        )}

        {needsVerification ? (
          <div className="stack-sm">
            {infoMsg && <div className="customer-auth-info">{infoMsg}</div>}
            {authError && (
              <div className="customer-auth-error" role="alert">
                {authError}
              </div>
            )}

            <button
              type="button"
              className="btn btn-primary"
              style={{ width: '100%' }}
              onClick={handleCheckVerification}
              disabled={busy}
              id="customer-verify-continue"
            >
              <CheckCircle2 size={16} />
              {busy ? 'Checking...' : "I've Verified — Add to Cart"}
            </button>

            <button
              type="button"
              className="btn btn-outline"
              style={{ width: '100%' }}
              onClick={handleResend}
              disabled={busy}
              id="customer-verify-resend"
            >
              <RefreshCw size={15} />
              Resend Verification Email
            </button>

            <button
              type="button"
              className="customer-auth-link"
              onClick={async () => {
                await logout();
                setInfoMsg('');
                clearAuthError?.();
              }}
            >
              Use a different account
            </button>
          </div>
        ) : (
          <>
            <button
              type="button"
              className="btn btn-primary"
              style={{ width: '100%' }}
              onClick={handleGoogle}
              disabled={busy}
              id="customer-google-signin"
            >
              {busy ? 'Signing in...' : 'Continue with Google'}
            </button>

            <div className="customer-auth-divider">
              <span>or with email</span>
            </div>

            {mode !== 'reset' && (
              <div className="customer-auth-tabs" role="tablist">
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === 'signin'}
                  className={`customer-auth-tab ${mode === 'signin' ? 'active' : ''}`}
                  onClick={() => switchMode('signin')}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === 'signup'}
                  className={`customer-auth-tab ${mode === 'signup' ? 'active' : ''}`}
                  onClick={() => switchMode('signup')}
                >
                  Create Account
                </button>
              </div>
            )}

            <form className="stack-sm" onSubmit={handleEmailSubmit}>
              {mode === 'signup' && (
                <div className="field">
                  <label htmlFor="cust-auth-name">Full Name</label>
                  <div className="customer-auth-input-wrap">
                    <User size={15} />
                    <input
                      id="cust-auth-name"
                      className="input"
                      type="text"
                      placeholder="Your full name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                      autoComplete="name"
                    />
                  </div>
                </div>
              )}

              <div className="field">
                <label htmlFor="cust-auth-email">Email Address</label>
                <div className="customer-auth-input-wrap">
                  <Mail size={15} />
                  <input
                    id="cust-auth-email"
                    className="input"
                    type="email"
                    placeholder="collector@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    autoComplete="email"
                  />
                </div>
              </div>

              {mode !== 'reset' && (
                <div className="field">
                  <div className="row-between">
                    <label htmlFor="cust-auth-password">Password</label>
                    {mode === 'signin' && (
                      <button
                        type="button"
                        className="customer-auth-link"
                        onClick={() => switchMode('reset')}
                        id="customer-forgot-pw"
                      >
                        Forgot password?
                      </button>
                    )}
                  </div>
                  <div className="customer-auth-input-wrap has-toggle">
                    <Lock size={15} />
                    <input
                      id="cust-auth-password"
                      className="input"
                      type={showPassword ? 'text' : 'password'}
                      placeholder={
                        mode === 'signup' ? 'Min 8 chars (A-Z, a-z, 0-9)' : 'Enter your password'
                      }
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      minLength={mode === 'signup' ? 8 : 6}
                      autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                    />
                    <button
                      type="button"
                      className="customer-auth-eye"
                      onClick={() => setShowPassword((v) => !v)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                    </button>
                  </div>

                  {mode === 'signup' && password.length > 0 && (
                    <div className="customer-pw-rules" aria-live="polite">
                      <span className={strength.checks.length ? 'ok' : ''}>8+ chars</span>
                      <span className={strength.checks.upper ? 'ok' : ''}>Uppercase</span>
                      <span className={strength.checks.lower ? 'ok' : ''}>Lowercase</span>
                      <span className={strength.checks.number ? 'ok' : ''}>Number</span>
                    </div>
                  )}
                </div>
              )}

              {infoMsg && <div className="customer-auth-info">{infoMsg}</div>}
              {authError && (
                <div className="customer-auth-error" role="alert">
                  {authError}
                </div>
              )}

              <button
                type="submit"
                className="btn btn-outline"
                style={{ width: '100%', marginTop: 4 }}
                disabled={busy || (mode === 'signup' && !strength.valid)}
                id="customer-email-submit"
              >
                {busy
                  ? 'Please wait...'
                  : mode === 'reset'
                    ? 'Send Reset Link'
                    : mode === 'signin'
                      ? 'Sign In & Add to Cart'
                      : 'Create Account & Verify Email'}
              </button>

              {mode === 'reset' && (
                <button
                  type="button"
                  className="customer-auth-link"
                  onClick={() => switchMode('signin')}
                >
                  Back to Sign In
                </button>
              )}
            </form>
          </>
        )}

        <div className="customer-auth-foot muted">
          <ShieldCheck size={14} color="#D4AF37" />
          <span>Verified Firebase Auth · Browse freely anytime</span>
        </div>
      </div>
    </div>
  );
}
