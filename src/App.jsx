import React from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Layout from './components/Layout';
import MaintenanceScreen from './components/MaintenanceScreen';
import { useStore } from './context/StoreContext';
import HomePage from './pages/HomePage';
import ShopPage from './pages/ShopPage';
import ProductDetailPage from './pages/ProductDetailPage';
import PreOrdersPage from './pages/PreOrdersPage';
import PreOrderDetailPage from './pages/PreOrderDetailPage';
import CartPage from './pages/CartPage';
import CheckoutPage from './pages/CheckoutPage';
import OrderConfirmationPage from './pages/OrderConfirmationPage';
import TrackOrderPage from './pages/TrackOrderPage';
import AboutPage from './pages/AboutPage';
import ContactPage from './pages/ContactPage';
import ShippingPolicyPage from './pages/ShippingPolicyPage';
import RefundPolicyPage from './pages/RefundPolicyPage';
import FaqPage from './pages/FaqPage';
import AdminPage from './pages/AdminPage';

export default function App() {
  const { settings, loading } = useStore();
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith('/admin');
  const isTrackRoute = location.pathname.startsWith('/track-order');

  if (!isAdminRoute && loading) {
    return (
      <div className="maintenance-page" aria-busy="true">
        <div className="muted" style={{ fontFamily: 'var(--font-mono)', fontSize: '0.78rem', letterSpacing: '0.18em', textTransform: 'uppercase' }}>
          ORVEXA COLLECTIBLES
        </div>
      </div>
    );
  }

  if (settings.maintenanceMode && !isAdminRoute && !isTrackRoute) {
    return <MaintenanceScreen />;
  }

  return (
    <Layout>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/shop" element={<ShopPage />} />
        <Route path="/product/:slug" element={<ProductDetailPage />} />
        <Route path="/pre-orders" element={<PreOrdersPage />} />
        <Route path="/pre-order/:slug" element={<PreOrderDetailPage />} />
        <Route path="/cart" element={<CartPage />} />
        <Route path="/checkout" element={<CheckoutPage />} />
        <Route path="/order-confirmation/:orderNumber" element={<OrderConfirmationPage />} />
        <Route path="/track-order" element={<TrackOrderPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/shipping-policy" element={<ShippingPolicyPage />} />
        <Route path="/refund-policy" element={<RefundPolicyPage />} />
        <Route path="/faq" element={<FaqPage />} />
        <Route path="/admin" element={<AdminPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Layout>
  );
}
