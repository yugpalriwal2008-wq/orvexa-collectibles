import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';

const StoreContext = createContext(null);

const FALLBACK_SETTINGS = {
  brandName: 'ORVEXA COLLECTIBLES',
  tagline: 'Drive Your Passion. Own the Legend.',
  whatsappNumber: '919876543210',
  supportEmail: 'support@orvexacollectibles.in',
  supportPhone: '+91 98765 43210',
  city: 'Mumbai, Maharashtra, India',
  instagramHandle: '@orvexacollectibles',
  upiId: 'orvexacollectibles@upi',
  upiQrImage: '/images/upi-qr-9054916996.jpg',
  shippingFlatFee: 99,
  freeShippingThreshold: 4999,
  codFee: 49,
  announcementText: 'Free protective-box shipping across India on orders above ₹4,999',
  showDemoNotice: true,
  maintenanceMode: false,
  ordersClosed: false,
  maintenanceMessage:
    "We're updating our showroom and curating new die-cast arrivals. Orders and pre-orders are temporarily paused and will reopen shortly.",
};

export function StoreProvider({ children }) {
  const [settings, setSettings] = useState(FALLBACK_SETTINGS);
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [preorders, setPreorders] = useState([]);
  const [payments, setPayments] = useState({
    razorpayEnabled: false,
    razorpayKeyId: null,
    upiEnabled: true,
    codEnabled: true,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');

  const showToast = useCallback((msg) => {
    setToast(msg);
    setTimeout(() => {
      setToast((prev) => (prev === msg ? '' : prev));
    }, 3200);
  }, []);

  const applyCatalogPayload = useCallback((data) => {
    if (!data || typeof data !== 'object') return;
    if (data.settings) setSettings({ ...FALLBACK_SETTINGS, ...data.settings });
    if (Array.isArray(data.categories)) setCategories(data.categories);
    if (Array.isArray(data.products)) setProducts(data.products);
    if (Array.isArray(data.preorders)) setPreorders(data.preorders);
    if (data.payments) setPayments(data.payments);
  }, []);

  const refreshCatalog = useCallback(
    async ({ fresh = false } = {}) => {
      try {
        setError('');
        const url = fresh ? '/api/catalog?fresh=1' : '/api/catalog';
        const res = await fetch(url, { cache: fresh ? 'no-store' : 'default' });
        if (!res.ok) throw new Error('Unable to load store catalogue.');
        const data = await res.json();
        applyCatalogPayload(data);
      } catch (err) {
        setError(err?.message || 'Catalogue failed to load.');
      } finally {
        setLoading(false);
      }
    },
    [applyCatalogPayload]
  );

  useEffect(() => {
    refreshCatalog({ fresh: true });
  }, [refreshCatalog]);

  // Smart cross-device stock, pre-order, and maintenance sync (Vercel-compatible polling + focus sync)
  useEffect(() => {
    if (typeof window === 'undefined') return undefined;

    const POLL_MS = 15000;
    const intervalId = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        refreshCatalog();
      }
    }, POLL_MS);

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        refreshCatalog({ fresh: true });
      }
    };
    const handleFocus = () => refreshCatalog();
    const handleOnline = () => refreshCatalog({ fresh: true });

    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('focus', handleFocus);
    window.addEventListener('online', handleOnline);

    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('focus', handleFocus);
      window.removeEventListener('online', handleOnline);
    };
  }, [refreshCatalog]);

  return (
    <StoreContext.Provider
      value={{
        settings,
        categories,
        products,
        preorders,
        payments,
        loading,
        error,
        refreshCatalog,
        toast,
        showToast,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  return useContext(StoreContext);
}
