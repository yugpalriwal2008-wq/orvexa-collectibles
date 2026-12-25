import React, { useCallback, useEffect, useState } from 'react';
import {
  LayoutDashboard,
  Car,
  FolderKanban,
  ShoppingCart,
  MessageSquare,
  Settings,
  Plus,
  Pencil,
  Trash2,
  Upload,
  LogOut,
  ShieldCheck,
  ExternalLink,
  MessageCircle,
  X,
  CalendarClock,
  Activity,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  Copy,
  XCircle,
  ClipboardList,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';
import PageMeta from '../components/PageMeta';
import ShipmentTracker from '../components/ShipmentTracker';
import AdminTrackingBar from '../components/AdminTrackingBar';
import AdminPaymentProofCard from '../components/AdminPaymentProofCard';
import {
  buildWhatsAppUrl,
  compressImageWithMeta,
  formatDate,
  formatINR,
  ORDER_STATUS_META,
  PREORDER_LISTING_STATUS_META,
  PREORDER_BOOKING_STATUS_META,
} from '../lib/format';

const EMPTY_PRODUCT = {
  id: null,
  name: '',
  brand: 'Hot Wheels',
  category: 'hot-wheels-mainlines',
  scale: '1:64',
  priceInr: '',
  mrpInr: '',
  stock: 1,
  sku: '',
  description: '',
  images: [],
  isNewArrival: true,
  isBestSeller: false,
  isSample: false,
  active: true,
};

const EMPTY_CATEGORY = {
  id: null,
  name: '',
  slug: '',
  subtitle: '',
  image: '/images/cat-hypercar.jpg',
  accent: '#D4AF37',
  sortOrder: 8,
  active: true,
};

const EMPTY_PREORDER = {
  id: null,
  name: '',
  brand: 'Mini GT',
  scale: '1:64',
  eta: '',
  advanceInr: '',
  balanceInr: '',
  slots: 5,
  status: 'open',
  sku: '',
  description: '',
  images: [],
  active: true,
};

export default function AdminPage() {
  const { user, authLoading, authError, showBrowserFallback, signInWithGoogle, getIdToken, logout } =
    useAuth();
  const { refreshCatalog, showToast } = useStore();

  const [tab, setTab] = useState('overview');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState('');

  const [productModal, setProductModal] = useState(null);
  const [categoryModal, setCategoryModal] = useState(null);
  const [preorderModal, setPreorderModal] = useState(null);
  const [poOrderSearch, setPoOrderSearch] = useState('');
  const [poOrderStatusFilter, setPoOrderStatusFilter] = useState('all');
  const [poImgUrl, setPoImgUrl] = useState('');
  const [newImgUrl, setNewImgUrl] = useState('');
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [settingsForm, setSettingsForm] = useState(null);
  const [orderSearch, setOrderSearch] = useState('');
  const [prodSearch, setProdSearch] = useState('');
  const [healthReport, setHealthReport] = useState(null);
  const [healthBusy, setHealthBusy] = useState(false);
  const [trackingSyncBusy, setTrackingSyncBusy] = useState(false);

  const authedFetch = useCallback(
    async (url, opts = {}) => {
      const token = await getIdToken();
      if (!token) throw new Error('Please sign in first.');
      const res = await fetch(url, {
        ...opts,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
          ...(opts.headers || {}),
        },
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error || `Request failed (${res.status})`);
      return json;
    },
    [getIdToken]
  );

  const loadOverview = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setApiError('');
    try {
      const json = await authedFetch('/api/admin/overview');
      setData(json);
      setSettingsForm(json.settings);
    } catch (err) {
      setApiError(err?.message || 'Unable to access admin dashboard.');
      setData(null);
    } finally {
      setLoading(false);
    }
  }, [user, authedFetch]);

  const loadHealth = useCallback(async () => {
    if (!user) return;
    setHealthBusy(true);
    try {
      const json = await authedFetch('/api/admin/health');
      setHealthReport(json.report);
    } catch (err) {
      alert(err?.message || 'Could not load health report.');
    } finally {
      setHealthBusy(false);
    }
  }, [user, authedFetch]);

  const runHealthAutoFix = useCallback(async () => {
    if (!user) return;
    setHealthBusy(true);
    try {
      const json = await authedFetch('/api/admin/health/run', { method: 'POST' });
      setHealthReport(json.report);
      showToast(
        json.fixedCount > 0
          ? `Health check complete — auto-fixed ${json.fixedCount} issue(s)`
          : 'Health check complete — no issues needed auto-fix'
      );
      if (json.fixedCount > 0) {
        await loadOverview();
        refreshCatalog();
      }
    } catch (err) {
      alert(err?.message || 'Could not run auto-fixer.');
    } finally {
      setHealthBusy(false);
    }
  }, [user, authedFetch, loadOverview, refreshCatalog, showToast]);

  useEffect(() => {
    if (user) loadOverview();
    else setData(null);
  }, [user, loadOverview]);

  async function handleImageUpload(file, target) {
    if (!file) return;
    setUploading(true);
    try {
      const { dataUrl, width, height, originalKept } = await compressImageWithMeta(file);
      const res = await authedFetch('/api/admin/upload-image', {
        method: 'POST',
        body: JSON.stringify({ dataUrl, filename: file.name, width, height }),
      });
      if (target === 'product') {
        setProductModal((prev) => ({
          ...prev,
          images: [...(prev.images || []), res.url],
        }));
      } else if (target === 'category') {
        setCategoryModal((prev) => ({ ...prev, image: res.url }));
      } else if (target === 'preorder') {
        setPreorderModal((prev) => ({
          ...prev,
          images: [...(prev.images || []), res.url],
        }));
      }
      const dims = width && height ? ` (${width}×${height})` : '';
      showToast(
        originalKept
          ? `Uploaded original HD image${dims}`
          : `Uploaded HD optimized image${dims}`
      );
    } catch (err) {
      alert(err?.message || 'Image upload failed');
    } finally {
      setUploading(false);
    }
  }

  async function handleSaveProduct(e) {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...productModal,
        priceInr: Number(productModal.priceInr || 0),
        mrpInr: Number(productModal.mrpInr || productModal.priceInr || 0),
        stock: Number(productModal.stock || 0),
      };
      if (productModal.id) {
        await authedFetch(`/api/admin/products/${productModal.id}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
        showToast('Product updated');
      } else {
        await authedFetch('/api/admin/products', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        showToast('Product added to catalogue');
      }
      setProductModal(null);
      await loadOverview();
      refreshCatalog();
    } catch (err) {
      alert(err?.message || 'Could not save product.');
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteProduct(id, name) {
    if (!confirm(`Delete "${name}" from the catalogue?`)) return;
    try {
      await authedFetch(`/api/admin/products/${id}`, { method: 'DELETE' });
      showToast('Product deleted');
      await loadOverview();
      refreshCatalog();
    } catch (err) {
      alert(err?.message || 'Delete failed.');
    }
  }

  async function handleClearSamples() {
    if (!confirm('Remove all sample listings? Your real products will stay untouched.')) return;
    try {
      const res = await authedFetch('/api/admin/sample-products', { method: 'DELETE' });
      showToast(`Removed ${res.deleted} sample listings`);
      await loadOverview();
      refreshCatalog();
    } catch (err) {
      alert(err?.message || 'Could not remove sample listings.');
    }
  }

  async function handleSaveCategory(e) {
    e.preventDefault();
    setSaving(true);
    try {
      if (categoryModal.id) {
        await authedFetch(`/api/admin/categories/${categoryModal.id}`, {
          method: 'PUT',
          body: JSON.stringify(categoryModal),
        });
        showToast('Category updated');
      } else {
        await authedFetch('/api/admin/categories', {
          method: 'POST',
          body: JSON.stringify(categoryModal),
        });
        showToast('Category created');
      }
      setCategoryModal(null);
      await loadOverview();
      refreshCatalog();
    } catch (err) {
      alert(err?.message || 'Could not save category.');
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteCategory(id, name) {
    if (!confirm(`Delete category "${name}"?`)) return;
    try {
      await authedFetch(`/api/admin/categories/${id}`, { method: 'DELETE' });
      showToast('Category deleted');
      await loadOverview();
      refreshCatalog();
    } catch (err) {
      alert(err?.message || 'Delete failed.');
    }
  }

  async function handleOrderStatus(orderId, status, trackingCode) {
    if (status === 'cancelled') {
      const target = (data?.orders || []).find((o) => o.id === orderId);
      return handleCancelOrder(target || { id: orderId, orderNumber: orderId });
    }
    try {
      await authedFetch(`/api/admin/orders/${orderId}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status, trackingCode }),
      });
      showToast(`Order ${orderId} updated to ${status}`);
      await loadOverview();
      refreshCatalog();
    } catch (err) {
      alert(err?.message || 'Status update failed.');
    }
  }

  async function handleCancelOrder(order) {
    const orderNumber = order?.orderNumber || order?.id;
    const confirmed = window.confirm(
      `Cancel order ${orderNumber}?\n\nThis will immediately remove it from your Orders section and put its product(s) back live in stock across all devices.`
    );
    if (!confirmed) return;
    try {
      await authedFetch(`/api/admin/orders/${order.id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status: 'cancelled' }),
      });
      // Immediately disappear from Orders list in UI
      setData((prev) =>
        prev
          ? {
              ...prev,
              orders: (prev.orders || []).filter((o) => o.id !== order.id),
            }
          : prev
      );
      showToast(`Order ${orderNumber} cancelled — product(s) restored live!`);
      await loadOverview();
      refreshCatalog();
    } catch (err) {
      alert(err?.message || 'Could not cancel order.');
    }
  }

  async function handleSavePreOrder(e) {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...preorderModal,
        advanceInr: Number(preorderModal.advanceInr || 0),
        balanceInr: Number(preorderModal.balanceInr || 0),
        slots: Number(preorderModal.slots ?? 0),
      };
      if (preorderModal.id) {
        await authedFetch(`/api/admin/preorders/${preorderModal.id}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
        showToast('Pre-order updated');
      } else {
        await authedFetch('/api/admin/preorders', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        showToast('Pre-order posted');
      }
      setPreorderModal(null);
      await loadOverview();
    } catch (err) {
      alert(err?.message || 'Could not save pre-order.');
    } finally {
      setSaving(false);
    }
  }

  async function handleDeletePreOrder(id, name) {
    if (!confirm(`Delete pre-order "${name}"?`)) return;
    try {
      await authedFetch(`/api/admin/preorders/${id}`, { method: 'DELETE' });
      showToast('Pre-order deleted');
      await loadOverview();
    } catch (err) {
      alert(err?.message || 'Could not delete pre-order.');
    }
  }

  async function handlePreOrderBookingStatus(bookingId, status, trackingCode) {
    if (status === 'cancelled') {
      const target = (data?.preorderBookings || []).find((b) => b.id === bookingId);
      return handleCancelPreOrderBooking(target || { id: bookingId, bookingNumber: bookingId });
    }
    try {
      await authedFetch(`/api/admin/preorder-bookings/${bookingId}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status, trackingCode }),
      });
      showToast(`Reservation ${bookingId} updated`);
      await loadOverview();
      refreshCatalog();
    } catch (err) {
      alert(err?.message || 'Could not update reservation.');
    }
  }

  async function handleCancelPreOrderBooking(booking) {
    const bookingNumber = booking?.bookingNumber || booking?.id;
    const confirmed = window.confirm(
      `Cancel pre-order ${bookingNumber}?\n\nThis will immediately remove it from Pre-Order Orders and return its slot(s) live across all devices.`
    );
    if (!confirmed) return;
    try {
      await authedFetch(`/api/admin/preorder-bookings/${booking.id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status: 'cancelled' }),
      });
      setData((prev) =>
        prev
          ? {
              ...prev,
              preorderBookings: (prev.preorderBookings || []).filter((b) => b.id !== booking.id),
            }
          : prev
      );
      showToast(`Pre-order ${bookingNumber} cancelled — slot(s) restored live!`);
      await loadOverview();
      refreshCatalog();
    } catch (err) {
      alert(err?.message || 'Could not cancel pre-order reservation.');
    }
  }

  async function handleSaveOrderTracking(orderId, payload) {
    try {
      const res = await authedFetch(`/api/admin/orders/${orderId}/tracking`, {
        method: 'PUT',
        body: JSON.stringify(payload),
      });
      showToast(
        res?.sync?.providerConfigured
          ? res?.sync?.updated
            ? `Tracking saved & synced live (${res.sync.stage})`
            : 'Tracking ID saved — auto-sync active'
          : 'Tracking ID saved & set to Processing (connect courier API key for live scans)'
      );
      await loadOverview();
    } catch (err) {
      alert(err?.message || 'Could not save tracking ID.');
    }
  }

  async function handleSavePreOrderTracking(bookingId, payload) {
    try {
      const res = await authedFetch(`/api/admin/preorder-bookings/${bookingId}/tracking`, {
        method: 'PUT',
        body: JSON.stringify(payload),
      });
      showToast(
        res?.sync?.providerConfigured
          ? res?.sync?.updated
            ? `Tracking saved & synced live (${res.sync.stage})`
            : 'Tracking ID saved — auto-sync active'
          : 'Tracking ID saved & set to Processing (connect courier API key for live scans)'
      );
      await loadOverview();
    } catch (err) {
      alert(err?.message || 'Could not save pre-order tracking ID.');
    }
  }

  async function handleSyncAllTracking() {
    setTrackingSyncBusy(true);
    try {
      const res = await authedFetch('/api/admin/tracking/sync', { method: 'POST' });
      if (!res?.providerConfigured) {
        showToast('Connect Shiprocket, Delhivery, or AfterShip API key to auto-pull live courier scans.');
      } else {
        showToast(`Synced ${res.checked} shipment(s) — ${res.updated} status update(s)`);
        await loadOverview();
      }
    } catch (err) {
      alert(err?.message || 'Tracking sync failed.');
    } finally {
      setTrackingSyncBusy(false);
    }
  }

  async function handleVerifyOrderPayment(orderId, action) {
    try {
      await authedFetch(`/api/admin/orders/${orderId}/verify-payment`, {
        method: 'POST',
        body: JSON.stringify({ action }),
      });
      showToast(
        action === 'approve'
          ? 'Payment approved — customer screen updated to Order Confirmed!'
          : 'Marked as Not Received — customer prompted to contact on WhatsApp.'
      );
      await loadOverview();
    } catch (err) {
      alert(err?.message || 'Could not update payment status.');
    }
  }

  async function handleVerifyPreOrderPayment(bookingId, action) {
    try {
      await authedFetch(`/api/admin/preorder-bookings/${bookingId}/verify-payment`, {
        method: 'POST',
        body: JSON.stringify({ action }),
      });
      showToast(
        action === 'approve'
          ? 'Advance approved — customer screen updated to Pre-Order Confirmed!'
          : 'Marked as Not Received — customer prompted to contact on WhatsApp.'
      );
      await loadOverview();
    } catch (err) {
      alert(err?.message || 'Could not update pre-order payment status.');
    }
  }

  async function handleSaveSettings(e) {
    e.preventDefault();
    setSaving(true);
    try {
      await authedFetch('/api/admin/settings', {
        method: 'PUT',
        body: JSON.stringify(settingsForm),
      });
      showToast('Store settings saved');
      await loadOverview();
      refreshCatalog();
    } catch (err) {
      alert(err?.message || 'Failed to save settings.');
    } finally {
      setSaving(false);
    }
  }

  if (authLoading) {
    return (
      <div className="container section">
        <div className="panel">Checking administrator session...</div>
      </div>
    );
  }

  if (!user) {
    return (
      <>
        <PageMeta title="Admin Sign In" />
        <div className="container section">
          <div className="panel stack-md" style={{ maxWidth: 480, margin: '28px auto', padding: 38, textAlign: 'center' }}>
            <ShieldCheck size={40} color="var(--accent-orange)" style={{ margin: '0 auto' }} />
            <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '1.6rem' }}>
              Admin Dashboard
            </h1>
            <p className="muted" style={{ fontSize: '0.92rem' }}>
              Sign in with your authorized Google account to manage products, images, stock,
              categories, customer orders, and store settings.
            </p>
            {authError && (
              <div className="alert alert-error" style={{ textAlign: 'left' }}>
                {authError}
              </div>
            )}
            <button
              type="button"
              className="btn btn-primary btn-lg btn-full"
              onClick={() => signInWithGoogle().catch(() => {})}
              id="admin-google-signin-btn"
            >
              Sign in with Google
            </button>
            {(showBrowserFallback || window.self !== window.top) && (
              <a
                href={window.location.href}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-outline btn-sm btn-full"
              >
                <ExternalLink size={14} />
                Open in Browser to Sign In
              </a>
            )}
          </div>
        </div>
      </>
    );
  }

  if (apiError && !data) {
    return (
      <div className="container section">
        <div className="panel stack-md" style={{ maxWidth: 520, margin: '0 auto', textAlign: 'center', padding: 36 }}>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '1.45rem' }}>Access Restricted</h1>
          <div className="alert alert-error" style={{ textAlign: 'left' }}>{apiError}</div>
          <p className="muted" style={{ fontSize: '0.86rem' }}>
            Signed in as <strong>{user.email}</strong>
          </p>
          <div className="row-gap" style={{ justifyContent: 'center' }}>
            <button type="button" className="btn btn-outline" onClick={logout}>
              <LogOut size={15} /> Sign Out
            </button>
          </div>
        </div>
      </div>
    );
  }

  const filteredProducts = (data?.products || []).filter((p) =>
    `${p.name} ${p.brand} ${p.sku} ${p.category}`.toLowerCase().includes(prodSearch.toLowerCase())
  );

  const filteredOrders = (data?.orders || [])
    .filter((o) => o.status !== 'cancelled')
    .filter((o) =>
      `${o.orderNumber} ${o.customerName} ${o.phone} ${o.city} ${o.pincode}`
        .toLowerCase()
        .includes(orderSearch.toLowerCase())
    );

  const activePreOrderBookings = (data?.preorderBookings || []).filter(
    (b) => b.status !== 'cancelled'
  );
  const filteredPreOrderBookings = activePreOrderBookings
    .filter((b) => poOrderStatusFilter === 'all' || b.status === poOrderStatusFilter)
    .filter((b) =>
      `${b.bookingNumber} ${b.preorderName} ${b.brand} ${b.customerName} ${b.phone} ${b.city} ${b.pincode} ${b.eta}`
        .toLowerCase()
        .includes(poOrderSearch.toLowerCase())
    );

  return (
    <>
      <PageMeta title="Admin Dashboard" />
      <div className="shop-header" style={{ padding: '32px 0 22px' }}>
        <div className="container row-between" style={{ flexWrap: 'wrap' }}>
          <div>
            <span className="eyebrow">Store Management</span>
            <h1 className="section-title" style={{ fontSize: '1.85rem' }}>
              ORVEXA Admin Dashboard
            </h1>
            <p className="muted" style={{ fontSize: '0.84rem', marginTop: 4 }}>
              Signed in as {user.email}
            </p>
          </div>
          <div className="row-gap">
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => setPreorderModal({ ...EMPTY_PREORDER })}
              id="admin-add-preorder-btn"
            >
              <CalendarClock size={15} /> Add Pre-Order
            </button>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => setProductModal({ ...EMPTY_PRODUCT })}
              id="admin-add-product-btn"
            >
              <Plus size={15} /> Add Product
            </button>
            <button type="button" className="btn btn-outline btn-sm" onClick={logout}>
              <LogOut size={15} /> Sign Out
            </button>
          </div>
        </div>
      </div>

      {(data?.settings?.maintenanceMode || data?.settings?.ordersClosed) && (
        <div className="container">
          <div className="admin-maintenance-banner" role="status">
            <span>
              <strong>
                {data?.settings?.maintenanceMode
                  ? 'Maintenance Mode is ON:'
                  : 'Orders Are Paused:'}
              </strong>{' '}
              {data?.settings?.maintenanceMode
                ? 'Public visitors see the Under Maintenance page.'
                : 'Storefront is browsable, but new orders & pre-orders are closed.'}{' '}
              {data?.settings?.ordersClosed && data?.settings?.maintenanceMode
                ? 'Orders & pre-orders are blocked server-side.'
                : ''}
            </span>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => setTab('settings')}
            >
              Manage in Store Settings
            </button>
          </div>
        </div>
      )}

      <div className="container admin-shell">
        <nav className="admin-nav" aria-label="Admin sections">
          {[
            ['overview', 'Overview', LayoutDashboard],
            ['products', `Products (${data?.products?.length || 0})`, Car],
            ['preorders', `Pre-Orders (${data?.preorders?.length || 0})`, CalendarClock],
            ['categories', `Categories (${data?.categories?.length || 0})`, FolderKanban],
            ['orders', `Orders (${data?.orders?.length || 0})`, ShoppingCart],
            ['preorder-orders', `Pre-Order Orders (${activePreOrderBookings.length})`, ClipboardList],
            ['inquiries', `Inquiries (${data?.stats?.openInquiries || 0})`, MessageSquare],
            ['health', 'Site Health', Activity],
            ['settings', 'Store Settings', Settings],
          ].map(([key, label, Icon]) => (
            <button
              key={key}
              type="button"
              className={`admin-nav-btn ${tab === key ? 'active' : ''}`}
              onClick={() => {
                setTab(key);
                if (key === 'health' && !healthReport) loadHealth();
              }}
            >
              <Icon size={16} />
              <span>{label}</span>
            </button>
          ))}
        </nav>

        <div className="stack-lg">
          {loading && !data ? (
            <div className="panel">Loading dashboard data...</div>
          ) : null}

          {data && tab === 'overview' && (
            <>
              <div className="kpi-grid">
                <div className="kpi-card">
                  <div className="kpi-label">Total Revenue</div>
                  <div className="kpi-value" style={{ color: 'var(--accent-orange)' }}>
                    {formatINR(data.stats.totalRevenue)}
                  </div>
                </div>
                <div className="kpi-card">
                  <div className="kpi-label">Orders</div>
                  <div className="kpi-value">{data.stats.totalOrders}</div>
                  <span className="muted" style={{ fontSize: '0.78rem' }}>
                    {data.stats.pendingOrders} pending
                  </span>
                </div>
                <div className="kpi-card">
                  <div className="kpi-label">Catalogue Models</div>
                  <div className="kpi-value">{data.stats.totalProducts}</div>
                  <span className="muted" style={{ fontSize: '0.78rem' }}>
                    {data.stats.lowStockCount} low stock
                  </span>
                </div>
                <div className="kpi-card">
                  <div className="kpi-label">Open Inquiries</div>
                  <div className="kpi-value" style={{ color: 'var(--accent-blue)' }}>
                    {data.stats.openInquiries}
                  </div>
                </div>
              </div>

              {data.stats.sampleCount > 0 && (
                <div className="alert alert-info row-between" style={{ flexWrap: 'wrap' }}>
                  <span>
                    You currently have <strong>{data.stats.sampleCount} sample listings</strong>{' '}
                    live so you can preview the store design. Clear them in one click once you add
                    your real inventory.
                  </span>
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    onClick={handleClearSamples}
                  >
                    Remove Sample Listings
                  </button>
                </div>
              )}

              <div className="panel stack-md">
                <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.15rem' }}>
                  Models by Category
                </h2>
                <div className="stack-sm">
                  {data.categoryBreakdown.map((item) => {
                    const max = Math.max(1, ...data.categoryBreakdown.map((c) => c.count));
                    return (
                      <div key={item.slug}>
                        <div className="row-between" style={{ fontSize: '0.86rem', marginBottom: 4 }}>
                          <span>{item.name}</span>
                          <span className="mono muted">{item.count}</span>
                        </div>
                        <div style={{ height: 7, background: '#1b2029', borderRadius: 99, overflow: 'hidden' }}>
                          <div
                            style={{
                              width: `${(item.count / max) * 100}%`,
                              height: '100%',
                              background: 'var(--accent-orange)',
                            }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </>
          )}

          {data && tab === 'products' && (
            <div className="stack-md">
              <div className="row-between" style={{ flexWrap: 'wrap' }}>
                <input
                  type="search"
                  className="input"
                  style={{ maxWidth: 340 }}
                  placeholder="Search products by name, brand, or SKU..."
                  value={prodSearch}
                  onChange={(e) => setProdSearch(e.target.value)}
                />
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => setProductModal({ ...EMPTY_PRODUCT })}
                >
                  <Plus size={15} /> Add New Model
                </button>
              </div>

              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Model</th>
                      <th>Brand / Scale</th>
                      <th>Price</th>
                      <th>Stock</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredProducts.map((p) => (
                      <tr key={p.id}>
                        <td>
                          <div className="row-gap" style={{ flexWrap: 'nowrap' }}>
                            <img
                              src={p.images?.[0] || '/images/cat-hypercar.jpg'}
                              alt=""
                              style={{ width: 52, height: 39, objectFit: 'contain', background: '#09090b', borderRadius: 4 }}
                            />
                            <div>
                              <div style={{ fontWeight: 600 }}>{p.name}</div>
                              <div className="mono muted" style={{ fontSize: '0.72rem' }}>
                                {p.sku}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td>
                          {p.brand} <span className="muted">· {p.scale}</span>
                        </td>
                        <td className="mono">{formatINR(p.priceInr)}</td>
                        <td className="mono" style={{ color: Number(p.stock) === 0 ? '#f87171' : '#6ee7a0' }}>
                          {p.stock}
                        </td>
                        <td>
                          <div className="row-gap" style={{ gap: 4 }}>
                            {p.isSample && <span className="tag">Sample</span>}
                            {!p.active && <span className="tag tag-oos">Hidden</span>}
                            {p.active && !p.isSample && <span className="tag tag-new">Live</span>}
                          </div>
                        </td>
                        <td>
                          <div className="row-gap" style={{ flexWrap: 'nowrap' }}>
                            <button
                              type="button"
                              className="icon-btn"
                              style={{ width: 32, height: 32 }}
                              onClick={() => setProductModal({ ...EMPTY_PRODUCT, ...p })}
                              title="Edit"
                            >
                              <Pencil size={14} />
                            </button>
                            <button
                              type="button"
                              className="icon-btn"
                              style={{ width: 32, height: 32 }}
                              onClick={() => handleDeleteProduct(p.id, p.name)}
                              title="Delete"
                            >
                              <Trash2 size={14} color="#f87171" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {data && tab === 'categories' && (
            <div className="stack-md">
              <div className="row-between">
                <h2 style={{ fontFamily: 'var(--font-display)' }}>Manage Categories</h2>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => setCategoryModal({ ...EMPTY_CATEGORY })}
                >
                  <Plus size={15} /> Add Category
                </button>
              </div>
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Category</th>
                      <th>Slug</th>
                      <th>Order</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.categories.map((c) => (
                      <tr key={c.id}>
                        <td>
                          <div className="row-gap" style={{ flexWrap: 'nowrap' }}>
                            <img
                              src={c.image}
                              alt=""
                              style={{ width: 52, height: 39, objectFit: 'contain', background: '#09090b', borderRadius: 4 }}
                            />
                            <div>
                              <strong>{c.name}</strong>
                              <div className="muted" style={{ fontSize: '0.78rem' }}>{c.subtitle}</div>
                            </div>
                          </div>
                        </td>
                        <td className="mono muted">{c.slug}</td>
                        <td className="mono">{c.sortOrder}</td>
                        <td>
                          <div className="row-gap" style={{ flexWrap: 'nowrap' }}>
                            <button
                              type="button"
                              className="icon-btn"
                              style={{ width: 32, height: 32 }}
                              onClick={() => setCategoryModal({ ...EMPTY_CATEGORY, ...c })}
                            >
                              <Pencil size={14} />
                            </button>
                            <button
                              type="button"
                              className="icon-btn"
                              style={{ width: 32, height: 32 }}
                              onClick={() => handleDeleteCategory(c.id, c.name)}
                            >
                              <Trash2 size={14} color="#f87171" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {data && tab === 'orders' && (
            <div className="stack-md">
              <div className="panel row-between" style={{ flexWrap: 'wrap', gap: 12, padding: '14px 18px' }}>
                <div style={{ fontSize: '0.84rem' }}>
                  <strong style={{ color: data?.trackingProvider?.configured ? '#22C55E' : 'var(--gold-champagne)' }}>
                    {data?.trackingProvider?.configured
                      ? `Live Auto-Sync Active: ${data.trackingProvider.label}`
                      : 'Courier Auto-Sync Ready (no live courier API key connected yet)'}
                  </strong>
                  <div className="muted" style={{ fontSize: '0.76rem', marginTop: 2 }}>
                    {data?.trackingProvider?.configured
                      ? 'Automatically checks courier scans every 15 min and updates Processing → Picked Up → In Transit → Delivered.'
                      : 'Paste a Tracking ID below to mark Processing & save the courier link. Add Shiprocket, Delhivery, or AfterShip API key to auto-pull live scans.'}
                  </div>
                </div>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  disabled={trackingSyncBusy}
                  onClick={handleSyncAllTracking}
                >
                  <RefreshCw size={14} /> {trackingSyncBusy ? 'Syncing...' : 'Sync Tracking Now'}
                </button>
              </div>

              <div className="row-between" style={{ flexWrap: 'wrap' }}>
                <input
                  type="search"
                  className="input"
                  style={{ maxWidth: 340 }}
                  placeholder="Search orders by ID, name, phone, or PIN..."
                  value={orderSearch}
                  onChange={(e) => setOrderSearch(e.target.value)}
                />
              </div>
              {filteredOrders.length === 0 ? (
                <div className="panel muted">No customer orders yet.</div>
              ) : (
                <div className="stack-md">
                  {filteredOrders.map((o) => {
                    const meta = ORDER_STATUS_META[o.status] || ORDER_STATUS_META.pending;
                    return (
                      <div key={o.id} className="panel stack-sm">
                        <div className="row-between" style={{ flexWrap: 'wrap' }}>
                          <div>
                            <span className="mono" style={{ fontWeight: 700, color: 'var(--accent-orange)' }}>
                              {o.orderNumber}
                            </span>{' '}
                            <span className="muted" style={{ fontSize: '0.82rem' }}>
                              · {formatDate(o.createdAt)} · {o.paymentMethod}
                            </span>
                          </div>
                          <span className="status-pill" style={{ color: meta.color }}>
                            {meta.label}
                          </span>
                        </div>
                        <div className="row-between" style={{ flexWrap: 'wrap', fontSize: '0.9rem' }}>
                          <div>
                            <strong>{o.customerName}</strong> ({o.phone})
                            <div className="muted" style={{ fontSize: '0.82rem' }}>
                              {o.addressLine}, {o.city}, {o.state} - {o.pincode}
                            </div>
                          </div>
                          <div className="mono" style={{ fontWeight: 700, fontSize: '1.1rem' }}>
                            {formatINR(o.total)}
                          </div>
                        </div>
                        <div style={{ fontSize: '0.84rem', color: 'var(--ink-secondary)' }}>
                          {(o.items || []).map((i) => `${i.name} × ${i.quantity}`).join(' • ')}
                        </div>
                        <AdminPaymentProofCard
                          record={o}
                          getIdToken={getIdToken}
                          onVerify={handleVerifyOrderPayment}
                        />

                        <AdminTrackingBar record={o} onSave={handleSaveOrderTracking} />

                        <ShipmentTracker status={o.status} trackingStage={o.trackingStage} compact />

                        <div className="row-gap" style={{ paddingTop: 10, borderTop: '1px solid var(--border-subtle)' }}>
                          <select
                            className="select"
                            style={{ width: 'auto' }}
                            value={o.status === 'shipped' ? 'in_transit' : o.status}
                            onChange={(e) =>
                              handleOrderStatus(o.id, e.target.value, o.trackingCode || '')
                            }
                          >
                            {Object.entries(ORDER_STATUS_META)
                              .filter(([k]) => k !== 'cancelled' && k !== 'shipped')
                              .map(([k, v]) => (
                                <option key={k} value={k}>
                                  {v.label}
                                </option>
                              ))}
                          </select>
                          <a
                            href={buildWhatsAppUrl(
                              o.phone,
                              `Hi ${o.customerName}, update on your Orvexa Collectibles order ${o.orderNumber}: Status is *${meta.label}*${o.trackingCode ? `, Tracking ID: ${o.trackingCode}` : ''}${o.trackingUrl ? ` (${o.trackingUrl})` : ''}.`
                            )}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn btn-whatsapp btn-sm"
                          >
                            <MessageCircle size={14} /> WhatsApp
                          </a>
                          <button
                            type="button"
                            className="btn btn-outline btn-sm"
                            style={{
                              marginLeft: 'auto',
                              borderColor: 'rgba(239, 68, 68, 0.45)',
                              color: '#fca5a5',
                            }}
                            onClick={() => handleCancelOrder(o)}
                          >
                            <XCircle size={14} /> Cancel Order
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {data && tab === 'preorder-orders' && (
            <div className="stack-md">
              <div className="kpi-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', marginBottom: 4 }}>
                <div className="kpi-card" style={{ padding: 16 }}>
                  <div className="kpi-label">Active Pre-Order Orders</div>
                  <div className="kpi-value" style={{ fontSize: '1.5rem' }}>
                    {activePreOrderBookings.length}
                  </div>
                </div>
                <div className="kpi-card" style={{ padding: 16 }}>
                  <div className="kpi-label">Total Advance Amount</div>
                  <div className="kpi-value" style={{ fontSize: '1.5rem', color: 'var(--gold-bright)' }}>
                    {formatINR(
                      activePreOrderBookings.reduce((sum, b) => sum + Number(b.advanceTotal || 0), 0)
                    )}
                  </div>
                </div>
                <div className="kpi-card" style={{ padding: 16 }}>
                  <div className="kpi-label">Balance on Arrival</div>
                  <div className="kpi-value" style={{ fontSize: '1.5rem', color: 'var(--gold-champagne)' }}>
                    {formatINR(
                      activePreOrderBookings.reduce((sum, b) => sum + Number(b.balanceTotal || 0), 0)
                    )}
                  </div>
                </div>
              </div>

              <div className="row-between" style={{ flexWrap: 'wrap', gap: 12 }}>
                <div className="row-gap" style={{ flex: 1, minWidth: 260 }}>
                  <input
                    type="search"
                    className="input"
                    style={{ maxWidth: 340 }}
                    placeholder="Search by Booking ID, car, name, phone, PIN..."
                    value={poOrderSearch}
                    onChange={(e) => setPoOrderSearch(e.target.value)}
                  />
                  <select
                    className="select"
                    style={{ width: 'auto' }}
                    value={poOrderStatusFilter}
                    onChange={(e) => setPoOrderStatusFilter(e.target.value)}
                  >
                    <option value="all">All Statuses</option>
                    {Object.entries(PREORDER_BOOKING_STATUS_META)
                      .filter(([k]) => k !== 'cancelled' && k !== 'dispatched')
                      .map(([k, v]) => (
                        <option key={k} value={k}>
                          {v.label}
                        </option>
                      ))}
                  </select>
                </div>
                <div className="row-gap">
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    disabled={trackingSyncBusy}
                    onClick={handleSyncAllTracking}
                  >
                    <RefreshCw size={14} /> {trackingSyncBusy ? 'Syncing...' : 'Sync Tracking'}
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() => setTab('preorders')}
                  >
                    <CalendarClock size={14} /> Manage Listings
                  </button>
                </div>
              </div>

              {filteredPreOrderBookings.length === 0 ? (
                <div className="panel muted" style={{ textAlign: 'center', padding: 42 }}>
                  {activePreOrderBookings.length === 0
                    ? 'No customer pre-order orders yet. Orders placed on your posted pre-orders will appear here automatically.'
                    : 'No pre-order orders match your search or status filter.'}
                </div>
              ) : (
                <div className="stack-md">
                  {filteredPreOrderBookings.map((b) => {
                    const meta =
                      PREORDER_BOOKING_STATUS_META[b.status] ||
                      PREORDER_BOOKING_STATUS_META.advance_pending;
                    return (
                      <div key={b.id} className="panel stack-sm">
                        <div className="row-between" style={{ flexWrap: 'wrap' }}>
                          <div>
                            <span className="mono" style={{ fontWeight: 700, color: 'var(--gold-bright)' }}>
                              {b.bookingNumber}
                            </span>{' '}
                            <span className="muted" style={{ fontSize: '0.82rem' }}>
                              · {formatDate(b.createdAt)} · ETA:{' '}
                              <strong style={{ color: 'var(--gold-champagne)' }}>{b.eta}</strong>
                            </span>
                          </div>
                          <span className="status-pill" style={{ color: meta.color }}>
                            {meta.label}
                          </span>
                        </div>
                        <div className="row-between" style={{ flexWrap: 'wrap', fontSize: '0.9rem' }}>
                          <div>
                            <strong>{b.customerName}</strong> ({b.phone})
                            <div className="muted" style={{ fontSize: '0.82rem' }}>
                              {b.addressLine}, {b.city}, {b.state} - {b.pincode}
                            </div>
                          </div>
                          <div style={{ textAlign: 'right' }}>
                            <div className="mono" style={{ fontWeight: 700, color: 'var(--gold-champagne)' }}>
                              Advance: {formatINR(b.advanceTotal)}
                            </div>
                            <div className="mono muted" style={{ fontSize: '0.8rem' }}>
                              Balance: {formatINR(b.balanceTotal)} · Total: {formatINR(b.totalPrice)}
                            </div>
                          </div>
                        </div>
                        <div className="row-gap" style={{ fontSize: '0.86rem', color: 'var(--ink-secondary)' }}>
                          {b.image && (
                            <img
                              src={b.image}
                              alt=""
                              style={{
                                width: 44,
                                height: 33,
                                objectFit: 'contain',
                                background: '#09090b',
                                borderRadius: 4,
                              }}
                            />
                          )}
                          <span>
                            <strong style={{ color: 'var(--ink-primary)' }}>{b.preorderName}</strong>{' '}
                            {b.brand ? `· ${b.brand}` : ''} × {b.quantity}
                          </span>
                        </div>
                        <AdminPaymentProofCard
                          record={b}
                          getIdToken={getIdToken}
                          onVerify={handleVerifyPreOrderPayment}
                        />

                        <AdminTrackingBar record={b} onSave={handleSavePreOrderTracking} />

                        <ShipmentTracker status={b.status} trackingStage={b.trackingStage} compact />

                        <div
                          className="row-gap"
                          style={{ paddingTop: 10, borderTop: '1px solid rgba(255,255,255,0.06)' }}
                        >
                          <select
                            className="select"
                            style={{ width: 'auto' }}
                            value={b.status === 'dispatched' ? 'in_transit' : b.status}
                            onChange={(e) =>
                              handlePreOrderBookingStatus(b.id, e.target.value, b.trackingCode || '')
                            }
                          >
                            {Object.entries(PREORDER_BOOKING_STATUS_META)
                              .filter(([k]) => k !== 'cancelled' && k !== 'dispatched')
                              .map(([k, v]) => (
                                <option key={k} value={k}>
                                  {v.label}
                                </option>
                              ))}
                          </select>
                          <a
                            href={buildWhatsAppUrl(
                              b.phone,
                              b.status === 'arrived'
                                ? `Hi ${b.customerName}, great news! Your pre-order *${b.preorderName}* (${b.bookingNumber}) has arrived at Orvexa Collectibles. Please pay the remaining balance of *${formatINR(b.balanceTotal)}* so we can dispatch it right away.`
                                : `Hi ${b.customerName}, update on your Orvexa Collectibles pre-order ${b.bookingNumber} (${b.preorderName}): Status is *${meta.label}*. ETA: ${b.eta}.${b.trackingCode ? ` Tracking ID: ${b.trackingCode}` : ''} Advance: ${formatINR(b.advanceTotal)}, Balance on arrival: ${formatINR(b.balanceTotal)}.`
                            )}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn btn-whatsapp btn-sm"
                          >
                            <MessageCircle size={14} /> WhatsApp
                          </a>
                          <button
                            type="button"
                            className="btn btn-outline btn-sm"
                            style={{
                              marginLeft: 'auto',
                              borderColor: 'rgba(239, 68, 68, 0.45)',
                              color: '#fca5a5',
                            }}
                            onClick={() => handleCancelPreOrderBooking(b)}
                          >
                            <XCircle size={14} /> Cancel Booking
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {data && tab === 'preorders' && (
            <div className="stack-md">
              <div className="row-between" style={{ flexWrap: 'wrap', gap: 12 }}>
                <div>
                  <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.25rem' }}>
                    Pre-Order Listings ({data.preorders?.length || 0})
                  </h2>
                  <p className="muted" style={{ fontSize: '0.82rem', marginTop: 2 }}>
                    Post upcoming die-cast models with ETA, advance amount, balance on arrival, and available slots.
                  </p>
                </div>
                <div className="row-gap">
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() => setTab('preorder-orders')}
                  >
                    <ClipboardList size={14} /> View Pre-Order Orders ({activePreOrderBookings.length})
                  </button>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => setPreorderModal({ ...EMPTY_PREORDER })}
                  >
                    <Plus size={15} /> Post New Pre-Order
                  </button>
                </div>
              </div>

              {(data.preorders || []).length === 0 ? (
                <div className="panel muted" style={{ textAlign: 'center', padding: 42 }}>
                  No pre-orders posted yet. Click <strong>Post New Pre-Order</strong> to add an
                  upcoming car with ETA, advance payment, and balance on arrival.
                </div>
              ) : (
                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>Model</th>
                        <th>ETA</th>
                        <th>Advance / Balance</th>
                        <th>Total</th>
                        <th>Slots</th>
                        <th>Status</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.preorders.map((po) => {
                        const st =
                          PREORDER_LISTING_STATUS_META[po.status] ||
                          PREORDER_LISTING_STATUS_META.open;
                        return (
                          <tr key={po.id}>
                            <td>
                              <div className="row-gap" style={{ flexWrap: 'nowrap' }}>
                                <img
                                  src={po.images?.[0] || '/images/hero-diecast.jpg'}
                                  alt=""
                                  style={{ width: 52, height: 39, objectFit: 'contain', background: '#09090b', borderRadius: 4 }}
                                />
                                <div>
                                  <div style={{ fontWeight: 600 }}>{po.name}</div>
                                  <div className="muted" style={{ fontSize: '0.75rem' }}>
                                    {po.brand} · {po.scale}
                                  </div>
                                </div>
                              </div>
                            </td>
                            <td style={{ color: 'var(--gold-champagne)', fontWeight: 500 }}>
                              {po.eta}
                            </td>
                            <td className="mono" style={{ fontSize: '0.8rem' }}>
                              <span style={{ color: 'var(--gold-bright)' }}>{formatINR(po.advanceInr)}</span>
                              <span className="muted"> / {formatINR(po.balanceInr)}</span>
                            </td>
                            <td className="mono">{formatINR(po.totalPriceInr)}</td>
                            <td className="mono">{po.slots}</td>
                            <td>
                              <span className="status-pill" style={{ color: st.color }}>
                                {st.label}
                              </span>
                            </td>
                            <td>
                              <div className="row-gap" style={{ flexWrap: 'nowrap' }}>
                                <button
                                  type="button"
                                  className="icon-btn"
                                  style={{ width: 32, height: 32 }}
                                  onClick={() => setPreorderModal({ ...EMPTY_PREORDER, ...po })}
                                  title="Edit Pre-Order"
                                >
                                  <Pencil size={14} />
                                </button>
                                <button
                                  type="button"
                                  className="icon-btn"
                                  style={{ width: 32, height: 32 }}
                                  onClick={() => handleDeletePreOrder(po.id, po.name)}
                                  title="Delete Pre-Order"
                                >
                                  <Trash2 size={14} color="#f87171" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {data && tab === 'inquiries' && (
            <div className="stack-md">
              {(data.inquiries || []).length === 0 ? (
                <div className="panel muted">No contact inquiries yet.</div>
              ) : (
                data.inquiries.map((inq) => (
                  <div key={inq.id} className="panel stack-sm">
                    <div className="row-between">
                      <strong>{inq.subject}</strong>
                      <span className="tag">{inq.status}</span>
                    </div>
                    <p className="muted" style={{ fontSize: '0.86rem' }}>
                      From {inq.name} {inq.phone ? `· ${inq.phone}` : ''} {inq.email ? `· ${inq.email}` : ''}
                    </p>
                    <p style={{ fontSize: '0.92rem' }}>{inq.message}</p>
                    <div className="row-gap">
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        onClick={async () => {
                          await authedFetch(`/api/admin/inquiries/${inq.id}`, {
                            method: 'PATCH',
                            body: JSON.stringify({
                              status: inq.status === 'open' ? 'resolved' : 'open',
                            }),
                          });
                          loadOverview();
                        }}
                      >
                        Mark {inq.status === 'open' ? 'Resolved' : 'Open'}
                      </button>
                      {inq.phone && (
                        <a
                          href={buildWhatsAppUrl(
                            inq.phone,
                            `Hi ${inq.name}, replying to your enquiry at Orvexa Collectibles regarding "${inq.subject}".`
                          )}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn btn-whatsapp btn-sm"
                        >
                          <MessageCircle size={14} /> Reply on WhatsApp
                        </a>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {data && tab === 'health' && (
            <div className="stack-md">
              <div className="panel row-between" style={{ flexWrap: 'wrap', gap: 16 }}>
                <div>
                  <span className="eyebrow" style={{ marginBottom: 4 }}>Automated Monitor</span>
                  <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.35rem' }}>
                    Site Health &amp; Auto-Fixer
                  </h2>
                  {healthReport && (
                    <p className="muted" style={{ fontSize: '0.84rem', marginTop: 4 }}>
                      Last checked: {new Date(healthReport.checkedAt).toLocaleString('en-IN')} · DB latency:{' '}
                      <span className="mono">{healthReport.latencyMs} ms</span>
                    </p>
                  )}
                </div>
                <div className="row-gap">
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    disabled={healthBusy}
                    onClick={loadHealth}
                  >
                    <RefreshCw size={14} /> Refresh
                  </button>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    disabled={healthBusy}
                    onClick={runHealthAutoFix}
                    id="admin-run-autofix-btn"
                  >
                    <Activity size={14} />
                    {healthBusy ? 'Checking...' : 'Run Check & Auto-Fix Now'}
                  </button>
                </div>
              </div>

              {healthBusy && !healthReport && (
                <div className="panel muted">Running live storefront &amp; database audit...</div>
              )}

              {healthReport && (
                <>
                  <div
                    className={`alert ${
                      healthReport.status === 'healthy'
                        ? 'alert-success'
                        : healthReport.status === 'warning'
                        ? 'alert-info'
                        : 'alert-error'
                    }`}
                  >
                    {healthReport.status === 'healthy' ? (
                      <CheckCircle2 size={18} style={{ flexShrink: 0, marginTop: 1 }} />
                    ) : (
                      <AlertTriangle size={18} style={{ flexShrink: 0, marginTop: 1 }} />
                    )}
                    <div>
                      <strong>
                        {healthReport.status === 'healthy'
                          ? 'All Systems Healthy'
                          : healthReport.status === 'warning'
                          ? `${healthReport.summary.totalIssues} minor item(s) to review`
                          : `${healthReport.summary.totalIssues} issue(s) need attention`}
                      </strong>
                      {healthReport.summary.autoFixedCount > 0 && (
                        <span>
                          {' '}
                          — automatically repaired{' '}
                          <strong>{healthReport.summary.autoFixedCount}</strong> issue(s) on the last run.
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="kpi-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))' }}>
                    {healthReport.checks.map((chk) => (
                      <div key={chk.key} className="kpi-card">
                        <div className="row-between">
                          <span className="kpi-label">{chk.label}</span>
                          {chk.status === 'ok' ? (
                            <CheckCircle2 size={16} color="#22C55E" />
                          ) : (
                            <AlertTriangle size={16} color={chk.status === 'error' ? '#EF4444' : '#D4AF37'} />
                          )}
                        </div>
                        <div style={{ fontSize: '0.88rem', marginTop: 10, color: 'var(--ink-primary)' }}>
                          {chk.detail}
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="panel stack-sm">
                    <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.05rem' }}>
                      Operations Queue
                    </h3>
                    <div className="kpi-grid" style={{ marginBottom: 0 }}>
                      <div className="kpi-card" style={{ padding: 14 }}>
                        <div className="kpi-label">Pending Orders</div>
                        <div className="kpi-value" style={{ fontSize: '1.4rem' }}>
                          {healthReport.operations.pendingOrders}
                        </div>
                      </div>
                      <div className="kpi-card" style={{ padding: 14 }}>
                        <div className="kpi-label">Advances Pending</div>
                        <div className="kpi-value" style={{ fontSize: '1.4rem', color: 'var(--gold-bright)' }}>
                          {healthReport.operations.pendingBookings}
                        </div>
                      </div>
                      <div className="kpi-card" style={{ padding: 14 }}>
                        <div className="kpi-label">Arrived (Balance Due)</div>
                        <div className="kpi-value" style={{ fontSize: '1.4rem', color: 'var(--gold-champagne)' }}>
                          {healthReport.operations.arrivedBookings}
                        </div>
                      </div>
                      <div className="kpi-card" style={{ padding: 14 }}>
                        <div className="kpi-label">Open Inquiries</div>
                        <div className="kpi-value" style={{ fontSize: '1.4rem' }}>
                          {healthReport.operations.openInquiries}
                        </div>
                      </div>
                    </div>
                  </div>

                  {healthReport.fixed.length > 0 && (
                    <div className="panel stack-sm">
                      <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.05rem', color: '#7ee2a8' }}>
                        Auto-Fixes Applied ({healthReport.fixed.length})
                      </h3>
                      {healthReport.fixed.map((f, i) => (
                        <div
                          key={`${f.targetId}-${i}`}
                          style={{
                            padding: '10px 12px',
                            borderRadius: 'var(--radius-sm)',
                            background: 'rgba(34, 197, 94, 0.08)',
                            border: '1px solid rgba(34, 197, 94, 0.25)',
                            fontSize: '0.86rem',
                          }}
                        >
                          <strong>{f.title}</strong> — {f.action}
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="panel stack-sm">
                    <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.05rem' }}>
                      Issues Needing Review ({healthReport.issues.length})
                    </h3>
                    {healthReport.issues.length === 0 ? (
                      <p className="muted" style={{ fontSize: '0.88rem' }}>
                        Nothing flagged right now. Every active product, pre-order, category cover,
                        and setting passed checks cleanly.
                      </p>
                    ) : (
                      healthReport.issues.map((iss, i) => (
                        <div
                          key={`${iss.section}-${i}`}
                          className="row-between"
                          style={{
                            flexWrap: 'wrap',
                            padding: '12px 14px',
                            borderRadius: 'var(--radius-sm)',
                            background: '#0a0a0c',
                            border: `1px solid ${iss.severity === 'error' ? 'rgba(239,68,68,0.4)' : 'rgba(212,175,55,0.28)'}`,
                            fontSize: '0.86rem',
                          }}
                        >
                          <div>
                            <strong>{iss.title}</strong>
                            <div className="muted" style={{ marginTop: 2 }}>{iss.detail}</div>
                          </div>
                          <button
                            type="button"
                            className="btn btn-outline btn-sm"
                            onClick={() => setTab(iss.section === 'settings' ? 'settings' : iss.section)}
                          >
                            Open {iss.section}
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                </>
              )}

              <div className="panel stack-sm">
                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.08rem' }}>
                  24/7 Five-Minute Uptime Alerts (Free Setup)
                </h3>
                <p className="muted" style={{ fontSize: '0.88rem', lineHeight: 1.65 }}>
                  Point a free monitor on <strong>UptimeRobot</strong> or <strong>Better Stack</strong>{' '}
                  at the health URL below (every <strong>5 minutes</strong>). Each ping checks your
                  server + database, triggers a silent auto-heal at most once every 5 minutes, keeps
                  your store warm, and emails you immediately if anything ever goes down.
                </p>
                <div className="row-gap" style={{ marginTop: 6 }}>
                  <input
                    className="input mono"
                    readOnly
                    style={{ flex: 1, minWidth: 260 }}
                    value={`${window.location.origin}/api/health/check`}
                  />
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() => {
                      navigator.clipboard?.writeText(`${window.location.origin}/api/health/check`);
                      showToast('Copied health check URL');
                    }}
                  >
                    <Copy size={14} /> Copy URL
                  </button>
                </div>
              </div>
            </div>
          )}

          {data && tab === 'settings' && settingsForm && (
            <form onSubmit={handleSaveSettings} className="panel stack-md">
              <h2 style={{ fontFamily: 'var(--font-display)' }}>Storefront &amp; Contact Settings</h2>

              <div className={`alert ${data.razorpayConfigured ? 'alert-success' : 'alert-info'}`}>
                <strong>Razorpay Online Gateway:</strong>{' '}
                {data.razorpayConfigured
                  ? 'Active & verified with server keys.'
                  : 'Ready to connect. Add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET environment variables on your Cloud Run service to enable online card/UPI checkout alongside WhatsApp & COD.'}
              </div>

              <div className="form-grid-2">
                <div className="field">
                  <label>Brand Name</label>
                  <input
                    className="input"
                    value={settingsForm.brandName || ''}
                    onChange={(e) => setSettingsForm({ ...settingsForm, brandName: e.target.value })}
                  />
                </div>
                <div className="field">
                  <label>WhatsApp Number (with country code, e.g. 919876543210)</label>
                  <input
                    className="input mono"
                    value={settingsForm.whatsappNumber || ''}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, whatsappNumber: e.target.value })
                    }
                  />
                </div>
              </div>

              <div className="form-grid-2">
                <div className="field">
                  <label>Support Phone</label>
                  <input
                    className="input"
                    value={settingsForm.supportPhone || ''}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, supportPhone: e.target.value })
                    }
                  />
                </div>
                <div className="field">
                  <label>Support Email</label>
                  <input
                    className="input"
                    type="email"
                    value={settingsForm.supportEmail || ''}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, supportEmail: e.target.value })
                    }
                  />
                </div>
              </div>

              <div className="form-grid-2">
                <div className="field">
                  <label>UPI ID (shown on confirmation page)</label>
                  <input
                    className="input mono"
                    value={settingsForm.upiId || ''}
                    onChange={(e) => setSettingsForm({ ...settingsForm, upiId: e.target.value })}
                  />
                </div>
                <div className="field">
                  <label>City / Region</label>
                  <input
                    className="input"
                    value={settingsForm.city || ''}
                    onChange={(e) => setSettingsForm({ ...settingsForm, city: e.target.value })}
                  />
                </div>
              </div>

              <div className="field">
                <label>Official UPI QR Code (shown at Checkout &amp; Pre-Order confirmation)</label>
                <div className="row-gap">
                  {[
                    ['/images/upi-qr-9054916996.jpg', '9054916996@fam (Monika)'],
                    ['/images/upi-qr-9328376120.jpg', '9328376120@fam'],
                  ].map(([src, label]) => {
                    const selected = (settingsForm.upiQrImage || '/images/upi-qr-9054916996.jpg') === src;
                    return (
                      <button
                        key={src}
                        type="button"
                        onClick={() => setSettingsForm({ ...settingsForm, upiQrImage: src })}
                        className={`payment-option ${selected ? 'selected' : ''}`}
                        style={{ padding: 10, gap: 10, alignItems: 'center' }}
                      >
                        <img
                          src={src}
                          alt={label}
                          style={{ width: 52, height: 52, objectFit: 'contain', borderRadius: 6, background: '#141310' }}
                        />
                        <span className="mono" style={{ fontSize: '0.8rem', color: selected ? 'var(--gold-bright)' : 'var(--ink-secondary)' }}>
                          {label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="form-grid-3">
                <div className="field">
                  <label>Flat Shipping (₹)</label>
                  <input
                    className="input mono"
                    type="number"
                    min="0"
                    value={settingsForm.shippingFlatFee ?? 99}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, shippingFlatFee: Number(e.target.value) })
                    }
                  />
                </div>
                <div className="field">
                  <label>Free Shipping Above (₹)</label>
                  <input
                    className="input mono"
                    type="number"
                    min="0"
                    value={settingsForm.freeShippingThreshold ?? 4999}
                    onChange={(e) =>
                      setSettingsForm({
                        ...settingsForm,
                        freeShippingThreshold: Number(e.target.value),
                      })
                    }
                  />
                </div>
                <div className="field">
                  <label>COD Fee (₹)</label>
                  <input
                    className="input mono"
                    type="number"
                    min="0"
                    value={settingsForm.codFee ?? 49}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, codFee: Number(e.target.value) })
                    }
                  />
                </div>
              </div>

              <div className="field">
                <label>Top Announcement Bar Text</label>
                <input
                  className="input"
                  value={settingsForm.announcementText || ''}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, announcementText: e.target.value })
                  }
                />
              </div>

              <label className="filter-option">
                <input
                  type="checkbox"
                  checked={Boolean(settingsForm.showDemoNotice)}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, showDemoNotice: e.target.checked })
                  }
                />
                Show preview/sample catalogue notice bar at top of storefront
              </label>

              <div
                style={{
                  borderTop: '1px solid rgba(212, 175, 55, 0.2)',
                  paddingTop: 18,
                  marginTop: 4,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 12,
                }}
              >
                <div style={{ fontFamily: 'var(--font-display)', fontSize: '1rem', color: 'var(--gold-champagne)' }}>
                  Maintenance &amp; Order Controls
                </div>
                <label className="filter-option">
                  <input
                    type="checkbox"
                    checked={Boolean(settingsForm.maintenanceMode)}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, maintenanceMode: e.target.checked })
                    }
                  />
                  Enable Maintenance Mode (show &ldquo;Under Maintenance&rdquo; page to visitors; /admin &amp; /track-order stay open)
                </label>
                <label className="filter-option">
                  <input
                    type="checkbox"
                    checked={Boolean(settingsForm.ordersClosed)}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, ordersClosed: e.target.checked })
                    }
                  />
                  Close new orders &amp; pre-orders (blocks checkout and reservations server-side)
                </label>
                <div className="field">
                  <label>Maintenance Message</label>
                  <textarea
                    className="textarea"
                    rows={3}
                    maxLength={400}
                    value={settingsForm.maintenanceMessage || ''}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, maintenanceMessage: e.target.value })
                    }
                    placeholder="We're updating our showroom and curating new die-cast arrivals. Orders and pre-orders are temporarily paused and will reopen shortly."
                  />
                </div>
              </div>

              <div>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? 'Saving...' : 'Save Settings'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>

      {/* Product Modal */}
      {productModal && (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <form onSubmit={handleSaveProduct} className="modal-card stack-md">
            <div className="row-between">
              <h2 style={{ fontFamily: 'var(--font-display)' }}>
                {productModal.id ? 'Edit Die-Cast Model' : 'Add New Die-Cast Model'}
              </h2>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setProductModal(null)}
              >
                <X size={17} />
              </button>
            </div>

            <div className="form-grid-2">
              <div className="field">
                <label>Model Name *</label>
                <input
                  className="input"
                  required
                  value={productModal.name}
                  onChange={(e) => setProductModal({ ...productModal, name: e.target.value })}
                />
              </div>
              <div className="field">
                <label>Brand *</label>
                <input
                  className="input"
                  required
                  value={productModal.brand}
                  onChange={(e) => setProductModal({ ...productModal, brand: e.target.value })}
                  placeholder="Hot Wheels, Mini GT, Bburago..."
                />
              </div>
            </div>

            <div className="form-grid-3">
              <div className="field">
                <label>Category *</label>
                <select
                  className="select"
                  value={productModal.category}
                  onChange={(e) => setProductModal({ ...productModal, category: e.target.value })}
                >
                  {(data?.categories || []).map((c) => (
                    <option key={c.id} value={c.slug}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label>Scale</label>
                <input
                  className="input mono"
                  value={productModal.scale || '1:64'}
                  onChange={(e) => setProductModal({ ...productModal, scale: e.target.value })}
                />
              </div>
              <div className="field">
                <label>SKU</label>
                <input
                  className="input mono"
                  value={productModal.sku || ''}
                  onChange={(e) => setProductModal({ ...productModal, sku: e.target.value })}
                  placeholder="Auto-generated if empty"
                />
              </div>
            </div>

            <div className="form-grid-3">
              <div className="field">
                <label>Selling Price (₹) *</label>
                <input
                  className="input mono"
                  type="number"
                  min="0"
                  required
                  value={productModal.priceInr}
                  onChange={(e) => setProductModal({ ...productModal, priceInr: e.target.value })}
                />
              </div>
              <div className="field">
                <label>MRP / Strikethrough (₹)</label>
                <input
                  className="input mono"
                  type="number"
                  min="0"
                  value={productModal.mrpInr || ''}
                  onChange={(e) => setProductModal({ ...productModal, mrpInr: e.target.value })}
                />
              </div>
              <div className="field">
                <label>Stock Quantity *</label>
                <input
                  className="input mono"
                  type="number"
                  min="0"
                  required
                  value={productModal.stock}
                  onChange={(e) => setProductModal({ ...productModal, stock: e.target.value })}
                />
              </div>
            </div>

            <div className="field">
              <label>Description</label>
              <textarea
                className="textarea"
                value={productModal.description || ''}
                onChange={(e) => setProductModal({ ...productModal, description: e.target.value })}
              />
            </div>

            <div className="field">
              <label>Product Images (Auto-HD up to 2048px — keeps original if under 700 KB)</label>
              <div className="row-gap">
                <label className="btn btn-outline btn-sm" style={{ cursor: 'pointer' }}>
                  <Upload size={14} />
                  {uploading ? 'Uploading...' : 'Upload Image File'}
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    hidden
                    disabled={uploading}
                    onChange={(e) => handleImageUpload(e.target.files?.[0], 'product')}
                  />
                </label>
                <input
                  className="input"
                  style={{ flex: 1, minWidth: 200 }}
                  placeholder="Or paste image URL & click Add"
                  value={newImgUrl}
                  onChange={(e) => setNewImgUrl(e.target.value)}
                />
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => {
                    if (!newImgUrl.trim()) return;
                    setProductModal((prev) => ({
                      ...prev,
                      images: [...(prev.images || []), newImgUrl.trim()],
                    }));
                    setNewImgUrl('');
                  }}
                >
                  Add URL
                </button>
              </div>
              <div className="row-gap" style={{ marginTop: 10 }}>
                {(productModal.images || []).map((src, i) => (
                  <div key={`${src}-${i}`} style={{ position: 'relative' }}>
                    <img
                      src={src}
                      alt=""
                      style={{
                        width: 78,
                        height: 58,
                        objectFit: 'contain', background: '#09090b',
                        borderRadius: 6,
                        border: '1px solid var(--border-medium)',
                      }}
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setProductModal((prev) => ({
                          ...prev,
                          images: prev.images.filter((_, idx) => idx !== i),
                        }))
                      }
                      style={{
                        position: 'absolute',
                        top: -6,
                        right: -6,
                        width: 20,
                        height: 20,
                        borderRadius: '50%',
                        background: '#ef4444',
                        color: '#fff',
                        fontSize: 11,
                        display: 'grid',
                        placeItems: 'center',
                      }}
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="row-gap" style={{ gap: 20 }}>
              <label className="filter-option">
                <input
                  type="checkbox"
                  checked={Boolean(productModal.isNewArrival)}
                  onChange={(e) =>
                    setProductModal({ ...productModal, isNewArrival: e.target.checked })
                  }
                />
                New Arrival
              </label>
              <label className="filter-option">
                <input
                  type="checkbox"
                  checked={Boolean(productModal.isBestSeller)}
                  onChange={(e) =>
                    setProductModal({ ...productModal, isBestSeller: e.target.checked })
                  }
                />
                Best Seller
              </label>
              <label className="filter-option">
                <input
                  type="checkbox"
                  checked={productModal.active !== false}
                  onChange={(e) => setProductModal({ ...productModal, active: e.target.checked })}
                />
                Visible in Store
              </label>
              <label className="filter-option">
                <input
                  type="checkbox"
                  checked={Boolean(productModal.isSample)}
                  onChange={(e) => setProductModal({ ...productModal, isSample: e.target.checked })}
                />
                Mark as Sample
              </label>
            </div>

            <div className="row-gap" style={{ justifyContent: 'flex-end' }}>
              <button type="button" className="btn btn-ghost" onClick={() => setProductModal(null)}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary" disabled={saving || uploading}>
                {saving ? 'Saving...' : productModal.id ? 'Save Changes' : 'Create Product'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Pre-Order Modal */}
      {preorderModal && (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <form onSubmit={handleSavePreOrder} className="modal-card stack-md">
            <div className="row-between">
              <h2 style={{ fontFamily: 'var(--font-display)' }}>
                {preorderModal.id ? 'Edit Pre-Order Listing' : 'Post New Pre-Order'}
              </h2>
              <button type="button" className="icon-btn" onClick={() => setPreorderModal(null)}>
                <X size={17} />
              </button>
            </div>

            <div className="form-grid-2">
              <div className="field">
                <label>Model Name *</label>
                <input
                  className="input"
                  required
                  value={preorderModal.name}
                  onChange={(e) => setPreorderModal({ ...preorderModal, name: e.target.value })}
                  placeholder="e.g. Mini GT Porsche 911 GT3 RS"
                />
              </div>
              <div className="field">
                <label>Brand *</label>
                <input
                  className="input"
                  required
                  value={preorderModal.brand}
                  onChange={(e) => setPreorderModal({ ...preorderModal, brand: e.target.value })}
                  placeholder="Hot Wheels, Mini GT, Bburago..."
                />
              </div>
            </div>

            <div className="form-grid-3">
              <div className="field">
                <label>Estimated Time of Arrival (ETA) *</label>
                <input
                  className="input"
                  required
                  value={preorderModal.eta}
                  onChange={(e) => setPreorderModal({ ...preorderModal, eta: e.target.value })}
                  placeholder="e.g. Mid Feb 2027 / 45 Days"
                />
              </div>
              <div className="field">
                <label>Scale</label>
                <input
                  className="input mono"
                  value={preorderModal.scale || '1:64'}
                  onChange={(e) => setPreorderModal({ ...preorderModal, scale: e.target.value })}
                />
              </div>
              <div className="field">
                <label>SKU (optional)</label>
                <input
                  className="input mono"
                  value={preorderModal.sku || ''}
                  onChange={(e) => setPreorderModal({ ...preorderModal, sku: e.target.value })}
                  placeholder="Auto-generated if empty"
                />
              </div>
            </div>

            <div className="form-grid-3">
              <div className="field">
                <label>Advance Payment Now (₹) *</label>
                <input
                  className="input mono"
                  type="number"
                  min="0"
                  required
                  value={preorderModal.advanceInr}
                  onChange={(e) => setPreorderModal({ ...preorderModal, advanceInr: e.target.value })}
                  placeholder="e.g. 500"
                />
              </div>
              <div className="field">
                <label>Pay on Arrival / Balance (₹) *</label>
                <input
                  className="input mono"
                  type="number"
                  min="0"
                  required
                  value={preorderModal.balanceInr}
                  onChange={(e) => setPreorderModal({ ...preorderModal, balanceInr: e.target.value })}
                  placeholder="e.g. 1200"
                />
              </div>
              <div className="field">
                <label>Total Price (Auto)</label>
                <div
                  className="input mono"
                  style={{
                    background: 'rgba(212, 175, 55, 0.08)',
                    borderColor: 'rgba(212, 175, 55, 0.35)',
                    color: 'var(--gold-champagne)',
                    fontWeight: 700,
                  }}
                >
                  {formatINR(Number(preorderModal.advanceInr || 0) + Number(preorderModal.balanceInr || 0))}
                </div>
              </div>
            </div>

            <div className="form-grid-2">
              <div className="field">
                <label>Available Pre-Order Slots *</label>
                <input
                  className="input mono"
                  type="number"
                  min="0"
                  required
                  value={preorderModal.slots}
                  onChange={(e) => setPreorderModal({ ...preorderModal, slots: e.target.value })}
                />
              </div>
              <div className="field">
                <label>Status</label>
                <select
                  className="select"
                  value={preorderModal.status || 'open'}
                  onChange={(e) => setPreorderModal({ ...preorderModal, status: e.target.value })}
                >
                  <option value="open">Open for Pre-Order</option>
                  <option value="closing_soon">Closing Soon</option>
                  <option value="closed">Closed / Full</option>
                </select>
              </div>
            </div>

            <div className="field">
              <label>Description &amp; Pre-Order Notes</label>
              <textarea
                className="textarea"
                value={preorderModal.description || ''}
                onChange={(e) => setPreorderModal({ ...preorderModal, description: e.target.value })}
                placeholder="Include release notes, packaging details, or **bold** highlights and - bullet points..."
              />
            </div>

            <div className="field">
              <label>Pre-Order Images (Auto-HD up to 2048px — keeps original if under 700 KB)</label>
              <div className="row-gap">
                <label className="btn btn-outline btn-sm" style={{ cursor: 'pointer' }}>
                  <Upload size={14} />
                  {uploading ? 'Uploading...' : 'Upload Image File'}
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    hidden
                    disabled={uploading}
                    onChange={(e) => handleImageUpload(e.target.files?.[0], 'preorder')}
                  />
                </label>
                <input
                  className="input"
                  style={{ flex: 1, minWidth: 200 }}
                  placeholder="Or paste image URL & click Add"
                  value={poImgUrl}
                  onChange={(e) => setPoImgUrl(e.target.value)}
                />
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => {
                    if (!poImgUrl.trim()) return;
                    setPreorderModal((prev) => ({
                      ...prev,
                      images: [...(prev.images || []), poImgUrl.trim()],
                    }));
                    setPoImgUrl('');
                  }}
                >
                  Add URL
                </button>
              </div>
              <div className="row-gap" style={{ marginTop: 10 }}>
                {(preorderModal.images || []).map((src, i) => (
                  <div key={`${src}-${i}`} style={{ position: 'relative' }}>
                    <img
                      src={src}
                      alt=""
                      style={{
                        width: 78,
                        height: 58,
                        objectFit: 'contain', background: '#09090b',
                        borderRadius: 6,
                        border: '1px solid var(--border-medium)',
                      }}
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setPreorderModal((prev) => ({
                          ...prev,
                          images: prev.images.filter((_, idx) => idx !== i),
                        }))
                      }
                      style={{
                        position: 'absolute',
                        top: -6,
                        right: -6,
                        width: 20,
                        height: 20,
                        borderRadius: '50%',
                        background: '#ef4444',
                        color: '#fff',
                        fontSize: 11,
                        display: 'grid',
                        placeItems: 'center',
                      }}
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <label className="filter-option">
              <input
                type="checkbox"
                checked={preorderModal.active !== false}
                onChange={(e) => setPreorderModal({ ...preorderModal, active: e.target.checked })}
              />
              Visible on Pre-Orders page
            </label>

            <div className="row-gap" style={{ justifyContent: 'flex-end' }}>
              <button type="button" className="btn btn-ghost" onClick={() => setPreorderModal(null)}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary" disabled={saving || uploading}>
                {saving ? 'Saving...' : preorderModal.id ? 'Save Changes' : 'Post Pre-Order'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Category Modal */}
      {categoryModal && (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <form onSubmit={handleSaveCategory} className="modal-card stack-md" style={{ maxWidth: 540 }}>
            <div className="row-between">
              <h2 style={{ fontFamily: 'var(--font-display)' }}>
                {categoryModal.id ? 'Edit Category' : 'Add Category'}
              </h2>
              <button type="button" className="icon-btn" onClick={() => setCategoryModal(null)}>
                <X size={17} />
              </button>
            </div>
            <div className="field">
              <label>Category Name *</label>
              <input
                className="input"
                required
                value={categoryModal.name}
                onChange={(e) => setCategoryModal({ ...categoryModal, name: e.target.value })}
              />
            </div>
            <div className="field">
              <label>Subtitle</label>
              <input
                className="input"
                value={categoryModal.subtitle || ''}
                onChange={(e) => setCategoryModal({ ...categoryModal, subtitle: e.target.value })}
              />
            </div>
            <div className="form-grid-2">
              <div className="field">
                <label>Sort Order</label>
                <input
                  className="input mono"
                  type="number"
                  value={categoryModal.sortOrder ?? 10}
                  onChange={(e) =>
                    setCategoryModal({ ...categoryModal, sortOrder: Number(e.target.value) })
                  }
                />
              </div>
              <div className="field">
                <label>Accent Color</label>
                <select
                  className="select"
                  value={categoryModal.accent === '#00A8FF' || categoryModal.accent === '#E8D59B' ? '#E8D59B' : '#D4AF37'}
                  onChange={(e) => setCategoryModal({ ...categoryModal, accent: e.target.value })}
                >
                  <option value="#D4AF37">Antique Gold</option>
                  <option value="#E8D59B">Champagne Gold</option>
                </select>
              </div>
            </div>
            <div className="field">
              <label>Cover Image</label>
              <div className="row-gap">
                <input
                  className="input"
                  style={{ flex: 1 }}
                  value={categoryModal.image || ''}
                  onChange={(e) => setCategoryModal({ ...categoryModal, image: e.target.value })}
                />
                <label className="btn btn-outline btn-sm" style={{ cursor: 'pointer' }}>
                  <Upload size={14} /> Upload
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    hidden
                    onChange={(e) => handleImageUpload(e.target.files?.[0], 'category')}
                  />
                </label>
              </div>
            </div>
            <div className="row-gap" style={{ justifyContent: 'flex-end' }}>
              <button type="button" className="btn btn-ghost" onClick={() => setCategoryModal(null)}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary" disabled={saving || uploading}>
                {saving ? 'Saving...' : 'Save Category'}
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}
