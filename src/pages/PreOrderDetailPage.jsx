import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ChevronRight,
  CalendarClock,
  Minus,
  Plus,
  CheckCircle2,
  MessageCircle,
  Lock,
  PackageSearch,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import PageMeta from '../components/PageMeta';
import FormattedText from '../components/FormattedText';
import UpiPaymentPanel from '../components/UpiPaymentPanel';
import { triggerCarLaunchCelebration } from '../lib/carSound';
import {
  buildWhatsAppUrl,
  formatINR,
  PREORDER_LISTING_STATUS_META,
} from '../lib/format';

const INDIAN_STATES = [
  'Andhra Pradesh', 'Assam', 'Bihar', 'Chandigarh', 'Chhattisgarh', 'Delhi',
  'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jammu & Kashmir', 'Jharkhand',
  'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya',
  'Odisha', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana',
  'Uttar Pradesh', 'Uttarakhand', 'West Bengal',
];

export default function PreOrderDetailPage() {
  const { slug } = useParams();
  const { settings, preorders } = useStore();

  const [fetchedPreorder, setFetchedPreorder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [imgIndex, setImgIndex] = useState(0);
  const [qty, setQty] = useState(1);

  const [form, setForm] = useState({
    customerName: '',
    phone: '',
    email: '',
    addressLine: '',
    city: '',
    state: 'Gujarat',
    pincode: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [booking, setBooking] = useState(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetch(`/api/preorders/${encodeURIComponent(slug)}`, { cache: 'no-store' })
      .then(async (r) => {
        const j = await r.json().catch(() => ({}));
        if (!r.ok) throw new Error(j.error || 'Pre-order not found.');
        return j;
      })
      .then((d) => {
        if (active) setFetchedPreorder(d.preorder);
      })
      .catch(() => {
        if (active) setFetchedPreorder(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [slug]);

  const preorder =
    preorders.find((p) => p.slug === slug || p.id === slug) || fetchedPreorder;

  useEffect(() => {
    if (!preorder) return;
    const slots = Number(preorder.slots || 0);
    if (slots > 0 && qty > slots) setQty(slots);
  }, [preorder, qty]);

  if (loading) {
    return (
      <div className="container section">
        <div className="panel muted">Loading pre-order details...</div>
      </div>
    );
  }

  if (!preorder) {
    return (
      <div className="container section">
        <div className="panel stack-md" style={{ textAlign: 'center', padding: 64 }}>
          <h1 className="section-title">Pre-Order Not Found</h1>
          <p className="muted">This upcoming release may have closed or been removed.</p>
          <div>
            <Link to="/pre-orders" className="btn btn-primary">
              Back to Pre-Orders
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const images =
    Array.isArray(preorder.images) && preorder.images.length
      ? preorder.images
      : ['/images/hero-diecast.jpg'];
  const activeImg = images[imgIndex] || images[0];
  const slots = Number(preorder.slots || 0);
  const isClosed = preorder.status === 'closed' || slots <= 0;
  const statusMeta =
    PREORDER_LISTING_STATUS_META[preorder.status] || PREORDER_LISTING_STATUS_META.open;

  const advanceTotal = Number(preorder.advanceInr || 0) * qty;
  const balanceTotal = Number(preorder.balanceInr || 0) * qty;
  const grandTotal = advanceTotal + balanceTotal;

  const waEnquiryUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    `Hi ${settings.brandName}, I'd like to pre-order:\n• Model: ${preorder.name}\n• ETA: ${preorder.eta}\n• Quantity: ${qty}\n• Advance Now: ${formatINR(advanceTotal)}\n• Balance on Arrival: ${formatINR(balanceTotal)}\n• Total: ${formatINR(grandTotal)}\n\nPlease share slot & UPI details.`
  );

  async function handleReserve(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await fetch('/api/preorders/book', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          preorderId: preorder.id,
          quantity: qty,
          ...form,
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error || 'Could not reserve pre-order slot.');
      setBooking(json.booking);
      triggerCarLaunchCelebration();
      setFetchedPreorder((prev) =>
        prev
          ? {
              ...prev,
              slots: Math.max(0, Number(prev.slots || 0) - qty),
              status: Number(prev.slots || 0) - qty <= 0 ? 'closed' : prev.status,
            }
          : prev
      );
    } catch (err) {
      setError(err?.message || 'Reservation failed.');
    } finally {
      setSubmitting(false);
    }
  }

  if (booking) {
    const waConfirmUrl = buildWhatsAppUrl(
      settings.whatsappNumber,
      `Hi ${settings.brandName}, I booked Pre-Order *${booking.bookingNumber}*.\n• Model: ${booking.preorderName}\n• Qty: ${booking.quantity}\n• ETA: ${booking.eta}\n• Advance Payable Now: ${formatINR(booking.advanceTotal)}\n• Balance on Arrival: ${formatINR(booking.balanceTotal)}\n• Total Price: ${formatINR(booking.totalPrice)}${booking.paymentUtr ? `\n• UPI UTR Ref: ${booking.paymentUtr}` : ''}\n\nShip to: ${booking.customerName}, ${booking.city} - ${booking.pincode}\nSending advance payment confirmation!`
    );

    return (
      <>
        <PageMeta title={`Pre-Order Booked ${booking.bookingNumber}`} />
        <div className="container section">
          <div className="panel stack-lg" style={{ maxWidth: 780, margin: '0 auto', padding: 34 }}>
            <div style={{ textAlign: 'center' }}>
              <CheckCircle2 size={54} color="#22C55E" style={{ margin: '0 auto 14px' }} />
              <span className="eyebrow">Booking Received</span>
              <h1 className="section-title">Pre-Order Request Received!</h1>
              <p className="muted" style={{ marginTop: 10 }}>
                Booking ID:{' '}
                <strong className="mono" style={{ color: 'var(--gold-bright)' }}>
                  {booking.bookingNumber}
                </strong>
              </p>
            </div>

            {settings.upiId && (
              <UpiPaymentPanel
                upiId={settings.upiId}
                qrImage={settings.upiQrImage || '/images/upi-qr-9054916996.jpg'}
                payeeName={settings.brandName}
                whatsappNumber={settings.whatsappNumber}
                amount={booking.advanceTotal}
                orderNumber={booking.bookingNumber}
                customerPhone={booking.phone}
                label="Pay Advance via Official QR"
                subNote={`Transfer ${formatINR(booking.advanceTotal)} now and upload your screenshot below to verify & lock in your pre-order. The remaining ${formatINR(booking.balanceTotal)} is payable on arrival (${booking.eta}).`}
                existingUtr={booking.paymentUtr || ''}
                initialPaymentStatus={booking.paymentStatus || 'pending_confirmation'}
                isPreOrder
                onStatusChange={(d) =>
                  setBooking((prev) => {
                    if (d.paymentStatus === 'paid' && prev?.paymentStatus !== 'paid') {
                      triggerCarLaunchCelebration();
                    }
                    return prev
                      ? {
                          ...prev,
                          ...(d.paymentStatus ? { paymentStatus: d.paymentStatus } : {}),
                          ...(d.paymentUtr ? { paymentUtr: d.paymentUtr } : {}),
                        }
                      : prev;
                  })
                }
              />
            )}

            <div
              style={{
                border: '1px solid var(--border-subtle)',
                borderRadius: 'var(--radius-md)',
                padding: 20,
                background: '#0a0a0c',
              }}
            >
              <div className="summary-row">
                <span>Model</span>
                <strong style={{ color: 'var(--ink-primary)' }}>{booking.preorderName} × {booking.quantity}</strong>
              </div>
              <div className="summary-row">
                <span>Estimated Arrival (ETA)</span>
                <span style={{ color: 'var(--gold-champagne)' }}>{booking.eta}</span>
              </div>
              <div className="summary-row">
                <span>Advance Due Now</span>
                <span className="mono" style={{ color: 'var(--gold-bright)', fontWeight: 700 }}>
                  {formatINR(booking.advanceTotal)}
                </span>
              </div>
              <div className="summary-row">
                <span>Balance Due on Arrival</span>
                <span className="mono">{formatINR(booking.balanceTotal)}</span>
              </div>
              <div className="summary-row total">
                <span>Total Price</span>
                <span className="mono">{formatINR(booking.totalPrice)}</span>
              </div>
            </div>

            <div className="row-gap" style={{ justifyContent: 'center' }}>
              <a href={waConfirmUrl} target="_blank" rel="noopener noreferrer" className="btn btn-whatsapp btn-lg">
                <MessageCircle size={18} />
                Confirm Advance on WhatsApp
              </a>
              <Link to={`/track-order?order=${booking.bookingNumber}`} className="btn btn-outline btn-lg">
                <PackageSearch size={18} />
                Track Pre-Order
              </Link>
            </div>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <PageMeta title={`Pre-Order: ${preorder.name}`} description={`Reserve ${preorder.name} (ETA: ${preorder.eta})`} />

      <div className="container" style={{ paddingTop: 28 }}>
        <nav
          aria-label="Breadcrumb"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            fontSize: '0.8rem',
            color: 'var(--ink-muted)',
            flexWrap: 'wrap',
          }}
        >
          <Link to="/">Home</Link>
          <ChevronRight size={13} />
          <Link to="/pre-orders">Pre-Orders</Link>
          <ChevronRight size={13} />
          <span style={{ color: 'var(--ink-secondary)' }}>{preorder.name}</span>
        </nav>

        <div className="pdp-grid">
          <div>
            <div className="pdp-main-img">
              <img src={activeImg} alt={preorder.name} />
            </div>
            {images.length > 1 && (
              <div className="pdp-thumbs">
                {images.map((src, i) => (
                  <button
                    type="button"
                    key={`${src}-${i}`}
                    className={`pdp-thumb ${i === imgIndex ? 'active' : ''}`}
                    onClick={() => setImgIndex(i)}
                    aria-label={`View image ${i + 1}`}
                  >
                    <img src={src} alt={`${preorder.name} view ${i + 1}`} />
                  </button>
                ))}
              </div>
            )}

            <div className="panel" style={{ marginTop: 24 }}>
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.1rem' }}>
                Pre-Order Details
              </h2>
              <FormattedText text={preorder.description} style={{ marginTop: 12 }} />
              {preorder.sku && (
                <p className="muted" style={{ fontSize: '0.82rem', marginTop: 12 }}>
                  SKU: <span className="mono">{preorder.sku}</span>
                </p>
              )}
            </div>
          </div>

          <div className="stack-md">
            <div className="panel stack-md">
              <div className="row-gap">
                <span className="product-brand" style={{ marginBottom: 0 }}>
                  {preorder.brand}
                </span>
                <span className="tag">{preorder.scale || '1:64'}</span>
                <span className={`tag ${isClosed ? 'tag-oos' : preorder.status === 'closing_soon' ? 'tag-hot' : 'tag-new'}`}>
                  {isClosed ? 'Closed' : statusMeta.label}
                </span>
              </div>

              <h1 className="pdp-title" style={{ marginTop: 0 }}>{preorder.name}</h1>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  padding: '12px 15px',
                  borderRadius: 'var(--radius-sm)',
                  background: 'rgba(212, 175, 55, 0.09)',
                  border: '1px solid rgba(212, 175, 55, 0.3)',
                }}
              >
                <CalendarClock size={19} color="var(--gold-primary)" style={{ flexShrink: 0 }} />
                <div>
                  <div style={{ fontSize: '0.68rem', fontFamily: 'var(--font-mono)', letterSpacing: '0.14em', textTransform: 'uppercase', color: 'var(--gold-primary)' }}>
                    Estimated Time of Arrival (ETA)
                  </div>
                  <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1.08rem', color: 'var(--ink-primary)' }}>
                    {preorder.eta}
                  </div>
                </div>
              </div>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr 1fr',
                  gap: 10,
                  padding: 14,
                  background: '#0a0a0c',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: 'var(--radius-sm)',
                }}
              >
                <div>
                  <div style={{ fontSize: '0.64rem', fontFamily: 'var(--font-mono)', letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--gold-primary)' }}>
                    Advance Now
                  </div>
                  <div className="mono" style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--gold-champagne)', marginTop: 4 }}>
                    {formatINR(advanceTotal)}
                  </div>
                </div>
                <div style={{ borderLeft: '1px solid rgba(255,255,255,0.08)', paddingLeft: 10 }}>
                  <div style={{ fontSize: '0.64rem', fontFamily: 'var(--font-mono)', letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--ink-muted)' }}>
                    On Arrival
                  </div>
                  <div className="mono" style={{ fontSize: '1.15rem', fontWeight: 600, color: 'var(--ink-primary)', marginTop: 4 }}>
                    {formatINR(balanceTotal)}
                  </div>
                </div>
                <div style={{ borderLeft: '1px solid rgba(255,255,255,0.08)', paddingLeft: 10 }}>
                  <div style={{ fontSize: '0.64rem', fontFamily: 'var(--font-mono)', letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--ink-muted)' }}>
                    Total Price
                  </div>
                  <div className="mono" style={{ fontSize: '1.15rem', fontWeight: 600, color: 'var(--ink-secondary)', marginTop: 4 }}>
                    {formatINR(grandTotal)}
                  </div>
                </div>
              </div>

              <div className="row-between" style={{ fontSize: '0.86rem' }}>
                <span className={`stock-dot ${isClosed ? 'out' : slots <= 2 ? 'low' : ''}`}>
                  {isClosed ? 'Out of stock' : slots === 1 ? '1 in stock' : `${slots} pcs in stock`}
                </span>
                {!isClosed && (
                  <div className="qty-control">
                    <button
                      type="button"
                      className="qty-btn"
                      style={{ width: 32, height: 32 }}
                      onClick={() => setQty((q) => Math.max(1, q - 1))}
                      aria-label="Decrease quantity"
                    >
                      <Minus size={13} />
                    </button>
                    <span className="qty-val">{qty}</span>
                    <button
                      type="button"
                      className="qty-btn"
                      style={{ width: 32, height: 32 }}
                      onClick={() => setQty((q) => Math.min(slots, q + 1))}
                      aria-label="Increase quantity"
                    >
                      <Plus size={13} />
                    </button>
                  </div>
                )}
              </div>

              <a
                href={waEnquiryUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-whatsapp btn-full"
              >
                <MessageCircle size={17} />
                {isClosed ? 'Ask About Next Batch on WhatsApp' : 'Pre-Order / Enquire on WhatsApp'}
              </a>
            </div>

            {!isClosed && (settings.maintenanceMode || settings.ordersClosed) && (
              <div className="alert alert-info">
                <span>
                  {settings.maintenanceMessage ||
                    'Pre-order reservations are temporarily paused while we update our store.'}
                </span>
              </div>
            )}

            {!isClosed && !settings.maintenanceMode && !settings.ordersClosed && (
              <form onSubmit={handleReserve} className="panel stack-md">
                <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.15rem' }}>
                  Book Yours Online
                </h2>
                <p className="muted" style={{ fontSize: '0.82rem', marginTop: -8 }}>
                  No payment is charged on this page. Book yours now and pay the{' '}
                  <strong style={{ color: 'var(--gold-champagne)' }}>{formatINR(advanceTotal)}</strong>{' '}
                  advance via UPI / WhatsApp to lock it in.
                </p>

                {error && <div className="alert alert-error">{error}</div>}

                <div className="form-grid-2">
                  <div className="field">
                    <label>Full Name *</label>
                    <input
                      className="input"
                      required
                      value={form.customerName}
                      onChange={(e) => setForm({ ...form, customerName: e.target.value })}
                      placeholder="Your full name"
                    />
                  </div>
                  <div className="field">
                    <label>10-digit Mobile *</label>
                    <input
                      className="input mono"
                      required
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
                  <label>Email (optional)</label>
                  <input
                    className="input"
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="you@example.com"
                  />
                </div>

                <div className="field">
                  <label>Shipping Address *</label>
                  <textarea
                    className="textarea"
                    style={{ minHeight: 74 }}
                    required
                    value={form.addressLine}
                    onChange={(e) => setForm({ ...form, addressLine: e.target.value })}
                    placeholder="House/Flat No., Street, Landmark"
                  />
                </div>

                <div className="form-grid-3">
                  <div className="field">
                    <label>City *</label>
                    <input
                      className="input"
                      required
                      value={form.city}
                      onChange={(e) => setForm({ ...form, city: e.target.value })}
                    />
                  </div>
                  <div className="field">
                    <label>State *</label>
                    <select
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
                    <label>PIN Code *</label>
                    <input
                      className="input mono"
                      required
                      inputMode="numeric"
                      maxLength={6}
                      pattern="[1-9][0-9]{5}"
                      value={form.pincode}
                      onChange={(e) =>
                        setForm({ ...form, pincode: e.target.value.replace(/\D/g, '').slice(0, 6) })
                      }
                      placeholder="395007"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="btn btn-primary btn-lg btn-full"
                  disabled={submitting}
                >
                  <Lock size={16} />
                  {submitting
                    ? 'Booking...'
                    : `BOOK YOURS · Advance ${formatINR(advanceTotal)}`}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
