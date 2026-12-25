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

  const refreshCatalog = useCallback(async () => {
    try {
      setError('');
      const res = await fetch('/api/catalog', { cache: 'no-store' });
      if (!res.ok) throw new Error('Unable to load store catalogue.');
      const data = await res.json();
      applyCatalogPayload(data);
    } catch (err) {
      setError(err?.message || 'Catalogue failed to load.');
    } finally {
      setLoading(false);
    }
  }, [applyCatalogPayload]);

  useEffect(() => {
    refreshCatalog();
  }, [refreshCatalog]);

  // Real-time cross-device stock, pre-order, and maintenance sync via SSE
  useEffect(() => {
    if (typeof window === 'undefined' || typeof EventSource === 'undefined') return undefined;
    let es = null;
    try {
      es = new EventSource('/api/catalog/stream');
      es.addEventListener('catalog', (event) => {
        try {
          const data = JSON.parse(event.data);
          applyCatalogPayload(data);
          setLoading(false);
        } catch {
          // ignore malformed SSE chunk
        }
      });
    } catch {
      // EventSource unsupported; fallback listeners below still sync
    }

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        refreshCatalog();
      }
    };
    const handleOnline = () => refreshCatalog();

    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('online', handleOnline);

    return () => {
      if (es) es.close();
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('online', handleOnline);
    };
  }, [applyCatalogPayload, refreshCatalog]);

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
