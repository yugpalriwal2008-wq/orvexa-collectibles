import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  GoogleAuthProvider,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
} from 'firebase/auth';
import { auth } from '../lib/firebase';

const AuthContext = createContext(null);

export function validatePasswordStrength(password) {
  const p = String(password || '');
  const checks = {
    length: p.length >= 8,
    upper: /[A-Z]/.test(p),
    lower: /[a-z]/.test(p),
    number: /[0-9]/.test(p),
  };
  const score = Object.values(checks).filter(Boolean).length;
  const valid = checks.length && checks.upper && checks.lower && checks.number;
  return { checks, score, valid };
}

function formatAuthError(err) {
  const code = err?.code || '';
  switch (code) {
    case 'auth/unauthorized-domain':
      return 'This domain is still authorizing Sign-In. Please reload in a moment or open directly in your browser.';
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/user-not-found':
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return 'Incorrect email or password. Please check and try again.';
    case 'auth/email-already-in-use':
      return 'An account with this email already exists. Switch to Sign In instead.';
    case 'auth/weak-password':
      return 'Password must be at least 8 characters with uppercase, lowercase, and a number.';
    case 'auth/too-many-requests':
      return 'Too many attempts detected. Please wait a couple of minutes before trying again.';
    case 'auth/user-disabled':
      return 'This account has been disabled. Please contact support.';
    case 'auth/operation-not-allowed':
      return 'Email/password sign-in is not enabled yet. Please use Continue with Google.';
    case 'auth/popup-closed-by-user':
    case 'auth/cancelled-popup-request':
      return 'Sign-in window was closed before completing.';
    default:
      return err?.message || 'Sign-in could not be completed.';
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authError, setAuthError] = useState('');
  const [showBrowserFallback, setShowBrowserFallback] = useState(false);

  useEffect(() => {
    if (window.location.hostname === '127.0.0.1') {
      const next = new URL(window.location.href);
      next.hostname = 'localhost';
      window.location.replace(next.toString());
      return;
    }
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setAuthLoading(false);
    });
    return () => unsub();
  }, []);

  function clearAuthError() {
    setAuthError('');
  }

  async function signInWithGoogle() {
    setAuthError('');
    setShowBrowserFallback(false);
    try {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: 'select_account' });
      const result = await signInWithPopup(auth, provider);
      return result.user;
    } catch (err) {
      const code = err?.code || '';
      if (
        code === 'auth/popup-blocked' ||
        code === 'auth/popup-closed-by-user' ||
        code === 'auth/cancelled-popup-request' ||
        code === 'auth/unauthorized-domain' ||
        window.self !== window.top
      ) {
        setShowBrowserFallback(true);
      }
      setAuthError(formatAuthError(err));
      throw err;
    }
  }

  async function signInWithEmail(email, password) {
    setAuthError('');
    try {
      const result = await signInWithEmailAndPassword(auth, email.trim(), password);
      if (result.user && result.user.email && !result.user.emailVerified) {
        await sendEmailVerification(result.user).catch(() => {});
      }
      return result.user;
    } catch (err) {
      setAuthError(formatAuthError(err));
      throw err;
    }
  }

  async function signUpWithEmail(name, email, password) {
    setAuthError('');
    const strength = validatePasswordStrength(password);
    if (!strength.valid) {
      const err = new Error('Password must be at least 8 characters with uppercase, lowercase, and a number.');
      setAuthError(err.message);
      throw err;
    }
    try {
      const result = await createUserWithEmailAndPassword(auth, email.trim(), password);
      const trimmedName = String(name || '').trim();
      if (trimmedName && result.user) {
        await updateProfile(result.user, { displayName: trimmedName }).catch(() => {});
      }
      if (result.user) {
        await sendEmailVerification(result.user).catch(() => {});
      }
      setUser(auth.currentUser ? { ...auth.currentUser } : result.user);
      return result.user;
    } catch (err) {
      setAuthError(formatAuthError(err));
      throw err;
    }
  }

  async function resendVerificationEmail() {
    setAuthError('');
    if (!auth.currentUser) return false;
    try {
      await sendEmailVerification(auth.currentUser);
      return true;
    } catch (err) {
      setAuthError(formatAuthError(err));
      throw err;
    }
  }

  async function reloadUser() {
    setAuthError('');
    if (!auth.currentUser) return null;
    try {
      await auth.currentUser.reload();
      const refreshed = auth.currentUser;
      setUser(refreshed ? { ...refreshed } : null);
      return refreshed;
    } catch (err) {
      setAuthError(formatAuthError(err));
      throw err;
    }
  }

  async function resetPassword(email) {
    setAuthError('');
    try {
      await sendPasswordResetEmail(auth, String(email || '').trim());
      return true;
    } catch (err) {
      setAuthError(formatAuthError(err));
      throw err;
    }
  }

  async function getIdToken(forceRefresh = false) {
    if (!auth.currentUser) return null;
    return auth.currentUser.getIdToken(forceRefresh);
  }

  async function logout() {
    await signOut(auth);
  }

  const isVerifiedUser = Boolean(user && (!user.email || user.emailVerified));

  return (
    <AuthContext.Provider
      value={{
        user,
        isVerifiedUser,
        authLoading,
        authError,
        showBrowserFallback,
        clearAuthError,
        signInWithGoogle,
        signInWithEmail,
        signUpWithEmail,
        resendVerificationEmail,
        reloadUser,
        resetPassword,
        getIdToken,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
