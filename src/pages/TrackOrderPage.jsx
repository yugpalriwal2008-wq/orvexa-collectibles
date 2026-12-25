import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, MessageCircle, CalendarClock, ExternalLink, Truck } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import PageMeta from '../components/PageMeta';
import ShipmentTracker from '../components/ShipmentTracker';
import {
  buildWhatsAppUrl,
  formatDate,
  formatINR,
  ORDER_STATUS_META,
  PREORDER_BOOKING_STATUS_META,
} from '../lib/format';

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
      const res = await fetch(url, { cache: 'no-store' });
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
        description="Quickly check Processing, Picked Up, In Transit, or Delivered status beside your Orvexa Collectibles order."
      />

      <div className="shop-header" style={{ padding: '44px 0 28px' }}>
        <div className="container">
          <span className="eyebrow blue">Quick Order Status</span>
          <h1 className="section-title">Track Your Order</h1>
          <p className="section-subtitle">
            Enter your Order ID (<span className="mono">ORX-...</span>) or Pre-Order Booking ID (
            <span className="mono">ORX-PO-...</span>) and mobile number to see status right beside your order.
          </p>
        </div>
      </div>

      <div className="container section-sm" style={{ maxWidth: 960, paddingTop: 24 }}>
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
          <div className="panel stack-md" style={{ marginTop: 20 }}>
            <div className="track-split-grid">
              {/* Left: compact order snapshot */}
              <div className="stack-sm">
                <div className="row-gap">
                  <span className="mono" style={{ fontWeight: 700, color: 'var(--gold-bright)', fontSize: '0.96rem' }}>
                    {order.orderNumber}
                  </span>
                  <span className="status-pill" style={{ color: statusMeta.color }}>
                    {statusMeta.label}
                  </span>
                </div>
                <div style={{ fontSize: '0.9rem', color: 'var(--ink-primary)' }}>
                  {(order.items || []).map((item) => `${item.name} × ${item.quantity}`).join(' • ')}
                </div>
                <div className="muted" style={{ fontSize: '0.8rem' }}>
                  Placed {formatDate(order.createdAt)} · {order.city}, {order.state} - {order.pincode} ·{' '}
                  <strong className="mono" style={{ color: 'var(--ink-primary)' }}>{formatINR(order.total)}</strong>
                </div>
                {order.trackingCode && (
                  <div className="row-gap" style={{ fontSize: '0.82rem' }}>
                    <Truck size={14} color="var(--gold-primary)" />
                    <span>
                      {order.courierLabel ? `${order.courierLabel}: ` : 'AWB: '}
                      <span className="mono" style={{ color: 'var(--gold-champagne)' }}>
                        {order.trackingCode}
                      </span>
                    </span>
                    {order.trackingUrl && (
                      <a
                        href={order.trackingUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="row-gap"
                        style={{ color: 'var(--gold-bright)', fontSize: '0.78rem', gap: 4 }}
                      >
                        Courier Page <ExternalLink size={12} />
                      </a>
                    )}
                  </div>
                )}
              </div>

              {/* Right: exact 4-stage live status right beside the order */}
              <div className="stack-sm">
                {order.status === 'cancelled' ? (
                  <div className="alert alert-error">This order has been cancelled.</div>
                ) : (
                  <ShipmentTracker status={order.status} trackingStage={order.trackingStage} />
                )}
                {order.trackingNote && (
                  <div style={{ fontSize: '0.8rem', color: 'var(--ink-secondary)', textAlign: 'center' }}>
                    {order.trackingNote}
                  </div>
                )}
                {order.lastTrackedAt && (
                  <div className="muted" style={{ fontSize: '0.72rem', textAlign: 'center' }}>
                    Last courier sync: {new Date(order.lastTrackedAt).toLocaleString('en-IN')}
                  </div>
                )}
              </div>
            </div>

            <div className="row-between" style={{ flexWrap: 'wrap', paddingTop: 12, borderTop: '1px solid rgba(255,255,255,0.06)' }}>
              {Array.isArray(order.trackingEvents) && order.trackingEvents.length > 0 ? (
                <div className="muted" style={{ fontSize: '0.78rem' }}>
                  Latest scan: <strong style={{ color: 'var(--ink-primary)' }}>{order.trackingEvents[0].statusText}</strong>
                  {order.trackingEvents[0].location ? ` · ${order.trackingEvents[0].location}` : ''}
                </div>
              ) : (
                <span className="muted" style={{ fontSize: '0.78rem' }}>
                  Stages: Processing · Picked Up · In Transit · Delivered
                </span>
              )}
              <a
                href={buildWhatsAppUrl(
                  settings.whatsappNumber,
                  `Hi ${settings.brandName}, I'd like an update on Order ${order.orderNumber}.`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-whatsapp btn-sm"
              >
                <MessageCircle size={14} /> WhatsApp Help
              </a>
            </div>
          </div>
        )}

        {preorderBooking && (
          <div className="panel stack-md" style={{ marginTop: 20 }}>
            <div className="track-split-grid">
              <div className="stack-sm">
                <div className="row-gap">
                  <span className="mono" style={{ fontWeight: 700, color: 'var(--gold-bright)', fontSize: '0.96rem' }}>
                    {preorderBooking.bookingNumber}
                  </span>
                  <span className="status-pill" style={{ color: poMeta.color }}>
                    {poMeta.label}
                  </span>
                </div>
                <div style={{ fontSize: '0.94rem', fontWeight: 600 }}>
                  {preorderBooking.preorderName} × {preorderBooking.quantity}
                </div>
                <div className="row-gap" style={{ fontSize: '0.82rem', color: 'var(--gold-champagne)' }}>
                  <CalendarClock size={14} color="var(--gold-primary)" />
                  <span>ETA: <strong>{preorderBooking.eta}</strong></span>
                  <span className="muted">
                    · Advance {formatINR(preorderBooking.advanceTotal)} · Balance {formatINR(preorderBooking.balanceTotal)}
                  </span>
                </div>
                <div className="muted" style={{ fontSize: '0.8rem' }}>
                  {preorderBooking.city}, {preorderBooking.state} - {preorderBooking.pincode}
                </div>
                {preorderBooking.trackingCode && (
                  <div className="row-gap" style={{ fontSize: '0.82rem' }}>
                    <Truck size={14} color="var(--gold-primary)" />
                    <span>
                      {preorderBooking.courierLabel ? `${preorderBooking.courierLabel}: ` : 'AWB: '}
                      <span className="mono" style={{ color: 'var(--gold-champagne)' }}>
                        {preorderBooking.trackingCode}
                      </span>
                    </span>
                    {preorderBooking.trackingUrl && (
                      <a
                        href={preorderBooking.trackingUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="row-gap"
                        style={{ color: 'var(--gold-bright)', fontSize: '0.78rem', gap: 4 }}
                      >
                        Courier Page <ExternalLink size={12} />
                      </a>
                    )}
                  </div>
                )}
              </div>

              <div className="stack-sm">
                {preorderBooking.status === 'cancelled' ? (
                  <div className="alert alert-error">This pre-order reservation has been cancelled.</div>
                ) : (
                  <ShipmentTracker
                    status={preorderBooking.status}
                    trackingStage={preorderBooking.trackingStage}
                  />
                )}
                {preorderBooking.trackingNote && (
                  <div style={{ fontSize: '0.8rem', color: 'var(--ink-secondary)', textAlign: 'center' }}>
                    {preorderBooking.trackingNote}
                  </div>
                )}
              </div>
            </div>

            <div className="row-between" style={{ flexWrap: 'wrap', paddingTop: 12, borderTop: '1px solid rgba(255,255,255,0.06)' }}>
              <span className="muted" style={{ fontSize: '0.78rem' }}>
                Stages: Processing · Picked Up · In Transit · Delivered
              </span>
              <a
                href={buildWhatsAppUrl(
                  settings.whatsappNumber,
                  `Hi ${settings.brandName}, I'd like an update on my Pre-Order ${preorderBooking.bookingNumber} (${preorderBooking.preorderName}).`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-whatsapp btn-sm"
              >
                <MessageCircle size={14} /> WhatsApp Help
              </a>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
