import React from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { CheckCircle2, MessageCircle, PackageSearch } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import PageMeta from '../components/PageMeta';
import { buildWhatsAppUrl, formatINR } from '../lib/format';

export default function OrderConfirmationPage() {
  const { orderNumber } = useParams();
  const { state } = useLocation();
  const { settings } = useStore();
  const order = state?.order;

  const itemSummary = order?.items
    ? order.items
        .map((i) => `• ${i.name} × ${i.quantity} (${formatINR(i.lineTotal)})`)
        .join('\n')
    : '';

  const waUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    `Hi ${settings.brandName}, I placed order *${orderNumber}*.\n${itemSummary ? `\nItems:\n${itemSummary}\n` : ''}${order ? `\nTotal: ${formatINR(order.total)}\nShip to: ${order.customerName}, ${order.city} - ${order.pincode}\nPayment: ${order.paymentMethod}` : ''}\n\nPlease confirm my order.`
  );

  return (
    <>
      <PageMeta title={`Order Confirmed ${orderNumber}`} />

      <div className="container section">
        <div className="panel stack-lg" style={{ maxWidth: 740, margin: '0 auto', padding: 38 }}>
          <div style={{ textAlign: 'center' }}>
            <CheckCircle2 size={54} color="#22C55E" style={{ margin: '0 auto 14px' }} />
            <span className="eyebrow">Order Received</span>
            <h1 className="section-title">Thank You for Your Order!</h1>
            <p className="muted" style={{ marginTop: 10 }}>
              Your Order ID is{' '}
              <strong className="mono" style={{ color: 'var(--accent-orange)' }}>
                {orderNumber}
              </strong>
              . Save this ID along with your mobile number to track updates anytime.
            </p>
          </div>

          {order && (
            <>
              {order.paymentMethod === 'upi_whatsapp' && settings.upiId && (
                <div className="alert alert-info">
                  <div>
                    <strong>Complete UPI Payment:</strong> Send{' '}
                    <strong>{formatINR(order.total)}</strong> to UPI ID{' '}
                    <span className="mono" style={{ color: '#fff' }}>{settings.upiId}</span>{' '}
                    and tap WhatsApp below with your screenshot for immediate dispatch confirmation.
                  </div>
                </div>
              )}

              <div
                style={{
                  border: '1px solid var(--border-subtle)',
                  borderRadius: 'var(--radius-md)',
                  padding: 20,
                  background: '#0d1015',
                }}
              >
                <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.05rem', marginBottom: 12 }}>
                  Order Details
                </h2>
                {order.items.map((item) => (
                  <div
                    key={item.productId}
                    className="row-between"
                    style={{ padding: '7px 0', fontSize: '0.9rem' }}
                  >
                    <span className="muted">
                      {item.name} × {item.quantity}
                    </span>
                    <span className="mono">{formatINR(item.lineTotal)}</span>
                  </div>
                ))}
                <div className="summary-row" style={{ borderTop: '1px solid var(--border-subtle)', marginTop: 10, paddingTop: 10 }}>
                  <span>Shipping</span>
                  <span className="mono">
                    {order.shippingFee === 0 ? 'FREE' : formatINR(order.shippingFee)}
                  </span>
                </div>
                {Number(order.codFee || 0) > 0 && (
                  <div className="summary-row">
                    <span>COD Fee</span>
                    <span className="mono">{formatINR(order.codFee)}</span>
                  </div>
                )}
                <div className="summary-row total">
                  <span>Total</span>
                  <span className="mono">{formatINR(order.total)}</span>
                </div>
                <p className="muted" style={{ fontSize: '0.84rem', marginTop: 12 }}>
                  Shipping to: <strong style={{ color: 'var(--ink-primary)' }}>{order.customerName}</strong> —{' '}
                  {order.addressLine}, {order.city}, {order.state} - {order.pincode}
                </p>
              </div>
            </>
          )}

          <div className="row-gap" style={{ justifyContent: 'center' }}>
            <a href={waUrl} target="_blank" rel="noopener noreferrer" className="btn btn-whatsapp btn-lg">
              <MessageCircle size={18} />
              Confirm on WhatsApp
            </a>
            <Link to={`/track-order?order=${orderNumber}`} className="btn btn-outline btn-lg">
              <PackageSearch size={18} />
              Track Order
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
