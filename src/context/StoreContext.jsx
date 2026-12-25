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
  shippingFlatFee: 99,
  freeShippingThreshold: 1999,
  codFee: 49,
  announcementText: 'Free protective-box shipping across India on orders above ₹1,999',
  showDemoNotice: true,
};

export function StoreProvider({ children }) {
  const [settings, setSettings] = useState(FALLBACK_SETTINGS);
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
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
    }, 2800);
  }, []);

  const refreshCatalog = useCallback(async () => {
    try {
      setError('');
      const res = await fetch('/api/catalog');
      if (!res.ok) throw new Error('Unable to load store catalogue.');
      const data = await res.json();
      if (data.settings) setSettings({ ...FALLBACK_SETTINGS, ...data.settings });
      setCategories(Array.isArray(data.categories) ? data.categories : []);
      setProducts(Array.isArray(data.products) ? data.products : []);
      if (data.payments) setPayments(data.payments);
    } catch (err) {
      setError(err?.message || 'Catalogue failed to load.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshCatalog();
  }, [refreshCatalog]);

  return (
    <StoreContext.Provider
      value={{
        settings,
        categories,
        products,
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
