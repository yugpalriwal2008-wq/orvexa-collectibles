import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShieldCheck, Lock, MessageCircle, Truck, CreditCard } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useStore } from '../context/StoreContext';
import { useAuth } from '../context/AuthContext';
import PageMeta from '../components/PageMeta';
import { formatINR } from '../lib/format';

const INDIAN_STATES = [
  'Andhra Pradesh', 'Assam', 'Bihar', 'Chandigarh', 'Chhattisgarh', 'Delhi',
  'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jammu & Kashmir', 'Jharkhand',
  'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya',
  'Odisha', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana',
  'Uttar Pradesh', 'Uttarakhand', 'West Bengal',
];

function loadRazorpayScript() {
  return new Promise((resolve) => {
    if (window.Razorpay) return resolve(true);
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export default function CheckoutPage() {
  const { items, summary, clearCart } = useCart();
  const { settings, payments, refreshCatalog } = useStore();
  const { user, getIdToken } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    customerName: user?.displayName || '',
    phone: '',
    email: user?.email || '',
    addressLine: '',
    city: '',
    state: 'Maharashtra',
    pincode: '',
  });

  useEffect(() => {
    if (!user) return;
    setForm((prev) => ({
      ...prev,
      customerName: prev.customerName || user.displayName || '',
      email: prev.email || user.email || '',
    }));
  }, [user]);

  const [paymentMethod, setPaymentMethod] = useState(
    payments.razorpayEnabled ? 'razorpay' : 'upi_whatsapp'
  );
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (settings.maintenanceMode || settings.ordersClosed) {
    return (
      <div className="container section">
        <PageMeta title="Orders Temporarily Closed" />
        <div className="panel stack-md" style={{ textAlign: 'center', padding: 64 }}>
          <h1 className="section-title">Orders Temporarily Closed</h1>
          <p className="muted" style={{ maxWidth: 520, margin: '0 auto' }}>
            {settings.maintenanceMessage ||
              'We are temporarily pausing new orders while we update the store. Please check back shortly or message us on WhatsApp.'}
          </p>
          <div className="row-gap" style={{ justifyContent: 'center' }}>
            <Link to="/track-order" className="btn btn-outline">
              Track Existing Order
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="container section">
        <div className="panel stack-md" style={{ textAlign: 'center', padding: 64 }}>
          <h1 className="section-title">No items in checkout</h1>
          <p className="muted">Add die-cast models to your cart before checking out.</p>
          <div>
            <Link to="/shop" className="btn btn-primary">
              Browse Models
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const codFee = paymentMethod === 'cod' ? Number(settings.codFee || 0) : 0;
  const finalTotal = summary.subtotal + summary.shippingFee + codFee;

  async function finalizeOrder(extra = {}) {
    const token = await getIdToken?.().catch(() => null);
    const headers = { 'Content-Type': 'application/json' };
    if (token) headers.Authorization = `Bearer ${token}`;

    const res = await fetch('/api/orders', {
      method: 'POST',
      headers,
      body: JSON.stringify({
        ...form,
        paymentMethod,
        items: items.map((i) => ({ productId: i.productId, quantity: i.quantity })),
        ...extra,
      }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Order could not be placed.');
    clearCart();
    refreshCatalog({ fresh: true });
    navigate(`/order-confirmation/${data.order.orderNumber}`, {
      state: { order: data.order },
    });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      if (paymentMethod === 'razorpay' && payments.razorpayEnabled) {
        const loaded = await loadRazorpayScript();
        if (!loaded) throw new Error('Could not load Razorpay checkout. Please try UPI / WhatsApp.');

        const token = await getIdToken?.().catch(() => null);
        const rzpHeaders = { 'Content-Type': 'application/json' };
        if (token) rzpHeaders.Authorization = `Bearer ${token}`;

        const createRes = await fetch('/api/payments/razorpay/create-order', {
          method: 'POST',
          headers: rzpHeaders,
          body: JSON.stringify({
            items: items.map((i) => ({ productId: i.productId, quantity: i.quantity })),
          }),
        });
        const orderMeta = await createRes.json();
        if (!createRes.ok) throw new Error(orderMeta.error || 'Payment initiation failed.');

        await new Promise((resolve, reject) => {
          const rzp = new window.Razorpay({
            key: orderMeta.keyId,
            amount: orderMeta.amount,
            currency: 'INR',
            name: settings.brandName,
            description: 'Die-Cast Collectibles Order',
            order_id: orderMeta.orderId,
            prefill: {
              name: form.customerName,
              email: form.email,
              contact: form.phone,
            },
            theme: { color: '#D4AF37' },
            handler: async (resp) => {
              try {
                await finalizeOrder({
                  razorpayOrderId: resp.razorpay_order_id,
                  razorpayPaymentId: resp.razorpay_payment_id,
                  razorpaySignature: resp.razorpay_signature,
                });
                resolve();
              } catch (err) {
                reject(err);
              }
            },
            modal: {
              ondismiss: () => reject(new Error('Payment cancelled before completion.')),
            },
          });
          rzp.open();
        });
      } else {
        await finalizeOrder();
      }
    } catch (err) {
      setError(err?.message || 'Unable to complete your order.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <PageMeta title="Checkout" description="Complete your ORVEXA COLLECTIBLES order securely with India-wide shipping." />

      <div className="shop-header">
        <div className="container">
          <span className="eyebrow">Secure Checkout</span>
          <h1 className="section-title">Shipping &amp; Payment</h1>
          <p className="section-subtitle">
            Simple, fast mobile-friendly checkout for deliveries across India.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="container cart-layout">
        <div className="stack-lg">
          {error && (
            <div className="alert alert-error" role="alert">
              {error}
            </div>
          )}

          <div className="panel stack-md">
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.2rem' }}>
              1. Customer &amp; Delivery Address
            </h2>

            <div className="form-grid-2">
              <div className="field">
                <label htmlFor="chk-name">Full Name *</label>
                <input
                  id="chk-name"
                  className="input"
                  required
                  value={form.customerName}
                  onChange={(e) => setForm({ ...form, customerName: e.target.value })}
                  placeholder="Aarav Mehta"
                />
              </div>
              <div className="field">
                <label htmlFor="chk-phone">Indian Mobile Number *</label>
                <input
                  id="chk-phone"
                  className="input"
                  required
                  type="tel"
                  inputMode="numeric"
                  maxLength={10}
                  pattern="[6-9][0-9]{9}"
                  value={form.phone}
                  onChange={(e) =>
                    setForm({ ...form, phone: e.target.value.replace(/\D/g, '').slice(0, 10) })
                  }
                  placeholder="9876543210"
                />
              </div>
            </div>

            <div className="field">
              <label htmlFor="chk-email">Email Address (for receipt &amp; updates)</label>
              <input
                id="chk-email"
                className="input"
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="collector@example.com"
              />
            </div>

            <div className="field">
              <label htmlFor="chk-addr">Full Shipping Address *</label>
              <textarea
                id="chk-addr"
                className="textarea"
                style={{ minHeight: 84 }}
                required
                value={form.addressLine}
                onChange={(e) => setForm({ ...form, addressLine: e.target.value })}
                placeholder="House/Flat No., Building, Street, Landmark"
              />
            </div>

            <div className="form-grid-3">
              <div className="field">
                <label htmlFor="chk-city">City *</label>
                <input
                  id="chk-city"
                  className="input"
                  required
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                  placeholder="Pune"
                />
              </div>
              <div className="field">
                <label htmlFor="chk-state">State *</label>
                <select
                  id="chk-state"
                  className="select"
                  value={form.state}
                  onChange={(e) => setForm({ ...form, state: e.target.value })}
                >
                  {INDIAN_STATES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label htmlFor="chk-pin">Indian PIN Code *</label>
                <input
                  id="chk-pin"
                  className="input mono"
                  required
                  inputMode="numeric"
                  maxLength={6}
                  pattern="[1-9][0-9]{5}"
                  value={form.pincode}
                  onChange={(e) =>
                    setForm({ ...form, pincode: e.target.value.replace(/\D/g, '').slice(0, 6) })
                  }
                  placeholder="411001"
                />
              </div>
            </div>
          </div>

          <div className="panel stack-md">
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.2rem' }}>
              2. Payment Method
            </h2>

            <label className={`payment-option ${paymentMethod === 'upi_whatsapp' ? 'selected' : ''}`}>
              <input
                type="radio"
                name="payment"
                checked={paymentMethod === 'upi_whatsapp'}
                onChange={() => setPaymentMethod('upi_whatsapp')}
                style={{ marginTop: 4, accentColor: 'var(--accent-orange)' }}
              />
              <div>
                <div className="row-gap" style={{ fontWeight: 600 }}>
                  <MessageCircle size={16} color="#25D366" />
                  UPI &amp; WhatsApp Order Confirmation (Recommended)
                </div>
                <p className="muted" style={{ fontSize: '0.84rem', marginTop: 4 }}>
                  Place your order now, reserve stock, and pay via UPI ({settings.upiId}) with
                  instant WhatsApp confirmation. Zero extra fee.
                </p>
              </div>
            </label>

            <label className={`payment-option ${paymentMethod === 'cod' ? 'selected' : ''}`}>
              <input
                type="radio"
                name="payment"
                checked={paymentMethod === 'cod'}
                onChange={() => setPaymentMethod('cod')}
                style={{ marginTop: 4, accentColor: 'var(--accent-orange)' }}
              />
              <div>
                <div className="row-gap" style={{ fontWeight: 600 }}>
                  <Truck size={16} color="var(--accent-blue)" />
                  Cash on Delivery (COD)
                  {Number(settings.codFee || 0) > 0 && (
                    <span className="tag">+{formatINR(settings.codFee)}</span>
                  )}
                </div>
                <p className="muted" style={{ fontSize: '0.84rem', marginTop: 4 }}>
                  Pay cash or UPI on delivery after WhatsApp confirmation of your shipping address.
                </p>
              </div>
            </label>

            <label
              className={`payment-option ${paymentMethod === 'razorpay' ? 'selected' : ''}`}
              style={{ opacity: payments.razorpayEnabled ? 1 : 0.6 }}
            >
              <input
                type="radio"
                name="payment"
                disabled={!payments.razorpayEnabled}
                checked={paymentMethod === 'razorpay'}
                onChange={() => setPaymentMethod('razorpay')}
                style={{ marginTop: 4, accentColor: 'var(--accent-orange)' }}
              />
              <div>
                <div className="row-gap" style={{ fontWeight: 600 }}>
                  <CreditCard size={16} color="var(--accent-orange)" />
                  Online Payment — Razorpay (UPI / Cards / NetBanking)
                  {!payments.razorpayEnabled && <span className="tag">Add Keys to Enable</span>}
                </div>
                <p className="muted" style={{ fontSize: '0.84rem', marginTop: 4 }}>
                  {payments.razorpayEnabled
                    ? 'Instant verified payment via UPI, Visa/Mastercard/RuPay, or NetBanking.'
                    : 'Razorpay gateway integration is built in and activates automatically once RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET are configured.'}
                </p>
              </div>
            </label>
          </div>
        </div>

        <aside className="panel stack-md" style={{ position: 'sticky', top: 'calc(var(--nav-height) + 20px)' }}>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.2rem' }}>
            Order Summary ({summary.count})
          </h2>

          <div className="stack-sm">
            {items.map((item) => (
              <div key={item.productId} className="row-between" style={{ fontSize: '0.88rem' }}>
                <span className="muted" style={{ flex: 1 }}>
                  {item.name} × <strong style={{ color: 'var(--ink-primary)' }}>{item.quantity}</strong>
                </span>
                <span className="mono">{formatINR(item.priceInr * item.quantity)}</span>
              </div>
            ))}
          </div>

          <div style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: 12 }}>
            <div className="summary-row">
              <span>Subtotal</span>
              <span className="mono">{formatINR(summary.subtotal)}</span>
            </div>
            <div className="summary-row">
              <span>Shipping</span>
              <span className="mono">
                {summary.shippingFee === 0 ? 'FREE' : formatINR(summary.shippingFee)}
              </span>
            </div>
            {codFee > 0 && (
              <div className="summary-row">
                <span>COD Handling Fee</span>
                <span className="mono">{formatINR(codFee)}</span>
              </div>
            )}
            <div className="summary-row total">
              <span>Total Payable</span>
              <span className="mono">{formatINR(finalTotal)}</span>
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-primary btn-lg btn-full"
            disabled={submitting}
            id="place-order-btn"
          >
            <Lock size={16} />
            {submitting ? 'Placing Order...' : `Place Order · ${formatINR(finalTotal)}`}
          </button>

          <div className="row-gap" style={{ fontSize: '0.78rem', color: 'var(--ink-muted)' }}>
            <ShieldCheck size={15} color="#22C55E" />
            <span>Prices &amp; stock are verified live before confirming your order.</span>
          </div>
        </aside>
      </form>
    </>
  );
}
