import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, MessageCircle, CalendarClock } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import PageMeta from '../components/PageMeta';
import {
  buildWhatsAppUrl,
  formatDate,
  formatINR,
  ORDER_STATUS_META,
  PREORDER_BOOKING_STATUS_META,
} from '../lib/format';

const ORDER_STEPS = ['Placed', 'Confirmed', 'Packed', 'Dispatched', 'Delivered'];
const PO_STEPS = ['Reserved', 'Advance Paid', 'Arrived', 'Balance Paid', 'Dispatched', 'Delivered'];

export default function TrackOrderPage() {
  const { settings } = useStore();
  const [searchParams] = useSearchParams();
  const [orderNumber, setOrderNumber] = useState(searchParams.get('order') || '');
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [order, setOrder] = useState(null);
  const [preorderBooking, setPreorderBooking] = useState(null);

  async function handleTrack(e) {
    e.preventDefault();
    setError('');
    setOrder(null);
    setPreorderBooking(null);
    setLoading(true);
    try {
      const url = `/api/orders/track?orderNumber=${encodeURIComponent(orderNumber.trim())}&phone=${encodeURIComponent(phone.trim())}`;
      const res = await fetch(url);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not locate your order.');
      if (data.isPreOrder && data.preorderBooking) {
        setPreorderBooking(data.preorderBooking);
      } else {
        setOrder(data.order);
      }
    } catch (err) {
      setError(err?.message || 'Unable to track order.');
    } finally {
      setLoading(false);
    }
  }

  const statusMeta = order ? ORDER_STATUS_META[order.status] || ORDER_STATUS_META.pending : null;
  const poMeta = preorderBooking
    ? PREORDER_BOOKING_STATUS_META[preorderBooking.status] ||
      PREORDER_BOOKING_STATUS_META.advance_pending
    : null;

  return (
    <>
      <PageMeta
        title="Track Your Order"
        description="Check live status, ETA, and courier details for your Orvexa Collectibles order or pre-order reservation."
      />

      <div className="shop-header">
        <div className="container">
          <span className="eyebrow blue">Order &amp; Pre-Order Status</span>
          <h1 className="section-title">Track Your Order</h1>
          <p className="section-subtitle">
            Enter your Order ID (<span className="mono">ORX-...</span>) or Pre-Order Booking ID (
            <span className="mono">ORX-PO-...</span>) along with your 10-digit mobile number.
          </p>
        </div>
      </div>

      <div className="container section-sm" style={{ maxWidth: 820 }}>
        <form onSubmit={handleTrack} className="panel stack-md">
          <div className="form-grid-2">
            <div className="field">
              <label htmlFor="track-id">Order / Booking ID *</label>
              <input
                id="track-id"
                className="input mono"
                required
                value={orderNumber}
                onChange={(e) => setOrderNumber(e.target.value.toUpperCase())}
                placeholder="ORX-... or ORX-PO-..."
              />
            </div>
            <div className="field">
              <label htmlFor="track-phone">Mobile Number *</label>
              <input
                id="track-phone"
                className="input mono"
                required
                inputMode="numeric"
                maxLength={10}
                value={phone}
                onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                placeholder="9876543210"
              />
            </div>
          </div>

          <button type="submit" className="btn btn-primary" disabled={loading} id="track-submit-btn">
            <Search size={16} />
            {loading ? 'Checking...' : 'Check Status'}
          </button>

          {error && (
            <div className="alert alert-error" role="alert">
              {error}
            </div>
          )}
        </form>

        {order && (
          <div className="panel stack-md" style={{ marginTop: 24 }}>
            <div className="row-between" style={{ flexWrap: 'wrap' }}>
              <div>
                <span className="eyebrow" style={{ marginBottom: 4 }}>
                  {order.orderNumber}
                </span>
                <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.35rem' }}>
                  Placed on {formatDate(order.createdAt)}
                </h2>
              </div>
              <span className="status-pill" style={{ color: statusMeta.color }}>
                {statusMeta.label}
              </span>
            </div>

            {order.status !== 'cancelled' && (
              <div className="timeline">
                {ORDER_STEPS.map((label, idx) => (
                  <div
                    key={label}
                    className={`timeline-step ${idx <= statusMeta.step ? 'done' : ''}`}
                  >
                    <div className="timeline-dot">{idx <= statusMeta.step ? '✓' : idx + 1}</div>
                    <span style={{ fontSize: '0.78rem', color: idx <= statusMeta.step ? 'var(--ink-primary)' : 'var(--ink-muted)' }}>
                      {label}
                    </span>
                  </div>
                ))}
              </div>
            )}

            {order.trackingNote && <div className="alert alert-info">{order.trackingNote}</div>}

            {order.trackingCode && (
              <p style={{ fontSize: '0.92rem' }}>
                <strong>Courier / AWB Tracking:</strong>{' '}
                <span className="mono" style={{ color: 'var(--gold-champagne)' }}>
                  {order.trackingCode}
                </span>
              </p>
            )}

            <div style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: 14 }}>
              {order.items.map((item) => (
                <div key={item.productId} className="row-between" style={{ padding: '6px 0', fontSize: '0.9rem' }}>
                  <span className="muted">
                    {item.name} × {item.quantity}
                  </span>
                  <span className="mono">{formatINR(item.lineTotal)}</span>
                </div>
              ))}
              <div className="summary-row total">
                <span>Total</span>
                <span className="mono">{formatINR(order.total)}</span>
              </div>
              <p className="muted" style={{ fontSize: '0.82rem', marginTop: 8 }}>
                Destination: {order.city}, {order.state} - {order.pincode}
              </p>
            </div>

            <a
              href={buildWhatsAppUrl(
                settings.whatsappNumber,
                `Hi ${settings.brandName}, I'd like an update on Order ${order.orderNumber}.`
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-whatsapp btn-sm"
              style={{ alignSelf: 'flex-start' }}
            >
              <MessageCircle size={15} />
              Ask About This Order on WhatsApp
            </a>
          </div>
        )}

        {preorderBooking && (
          <div className="panel stack-md" style={{ marginTop: 24 }}>
            <div className="row-between" style={{ flexWrap: 'wrap' }}>
              <div>
                <span className="eyebrow" style={{ marginBottom: 4 }}>
                  PRE-ORDER · {preorderBooking.bookingNumber}
                </span>
                <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.35rem' }}>
                  {preorderBooking.preorderName} × {preorderBooking.quantity}
                </h2>
              </div>
              <span className="status-pill" style={{ color: poMeta.color }}>
                {poMeta.label}
              </span>
            </div>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                fontSize: '0.88rem',
                color: 'var(--gold-champagne)',
              }}
            >
              <CalendarClock size={16} color="var(--gold-primary)" />
              <span>Estimated Arrival (ETA): <strong>{preorderBooking.eta}</strong></span>
            </div>

            {preorderBooking.status !== 'cancelled' && (
              <div className="timeline">
                {PO_STEPS.map((label, idx) => (
                  <div
                    key={label}
                    className={`timeline-step ${idx <= poMeta.step ? 'done' : ''}`}
                  >
                    <div className="timeline-dot">{idx <= poMeta.step ? '✓' : idx + 1}</div>
                    <span style={{ fontSize: '0.72rem', color: idx <= poMeta.step ? 'var(--ink-primary)' : 'var(--ink-muted)' }}>
                      {label}
                    </span>
                  </div>
                ))}
              </div>
            )}

            {preorderBooking.trackingNote && (
              <div className="alert alert-info">{preorderBooking.trackingNote}</div>
            )}

            {preorderBooking.trackingCode && (
              <p style={{ fontSize: '0.92rem' }}>
                <strong>Courier / AWB Tracking:</strong>{' '}
                <span className="mono" style={{ color: 'var(--gold-champagne)' }}>
                  {preorderBooking.trackingCode}
                </span>
              </p>
            )}

            <div style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: 14 }}>
              <div className="summary-row">
                <span>Advance Amount</span>
                <span className="mono" style={{ color: 'var(--gold-bright)' }}>
                  {formatINR(preorderBooking.advanceTotal)}
                </span>
              </div>
              <div className="summary-row">
                <span>Balance on Arrival</span>
                <span className="mono">{formatINR(preorderBooking.balanceTotal)}</span>
              </div>
              <div className="summary-row total">
                <span>Total Price</span>
                <span className="mono">{formatINR(preorderBooking.totalPrice)}</span>
              </div>
              <p className="muted" style={{ fontSize: '0.82rem', marginTop: 8 }}>
                Destination: {preorderBooking.city}, {preorderBooking.state} - {preorderBooking.pincode}
              </p>
            </div>

            <a
              href={buildWhatsAppUrl(
                settings.whatsappNumber,
                `Hi ${settings.brandName}, I'd like an update on my Pre-Order ${preorderBooking.bookingNumber} (${preorderBooking.preorderName}).`
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-whatsapp btn-sm"
              style={{ alignSelf: 'flex-start' }}
            >
              <MessageCircle size={15} />
              Ask About This Pre-Order on WhatsApp
            </a>
          </div>
        )}
      </div>
    </>
  );
}
