import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { CheckCircle2, Clock, AlertTriangle, MessageCircle, PackageSearch } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import PageMeta from '../components/PageMeta';
import UpiPaymentPanel from '../components/UpiPaymentPanel';
import { triggerCarLaunchCelebration } from '../lib/carSound';
import { buildWhatsAppUrl, formatINR } from '../lib/format';

export default function OrderConfirmationPage() {
  const { orderNumber } = useParams();
  const { state } = useLocation();
  const { settings } = useStore();
  const order = state?.order;
  const [submittedUtr, setSubmittedUtr] = useState(order?.paymentUtr || '');
  const [paymentStatus, setPaymentStatus] = useState(order?.paymentStatus || 'pending_confirmation');
  const launchedRef = useRef(false);

  useEffect(() => {
    if (!launchedRef.current) {
      launchedRef.current = true;
      triggerCarLaunchCelebration();
    }
  }, [orderNumber]);

  const isUpi = order?.paymentMethod === 'upi_whatsapp';
  const isPaid = paymentStatus === 'paid';
  const isNotReceived = paymentStatus === 'not_received';
  const isVerifying = paymentStatus === 'verification_pending';

  const itemSummary = order?.items
    ? order.items
        .map((i) => `• ${i.name} × ${i.quantity} (${formatINR(i.lineTotal)})`)
        .join('\n')
    : '';

  const waUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    `Hi ${settings.brandName}, I placed order *${orderNumber}*.\n${itemSummary ? `\nItems:\n${itemSummary}\n` : ''}${order ? `\nTotal: ${formatINR(order.total)}\nShip to: ${order.customerName}, ${order.city} - ${order.pincode}\nPayment: ${order.paymentMethod}${submittedUtr ? `\nUPI UTR Ref: ${submittedUtr}` : ''}` : ''}\n\nPlease confirm my order.`
  );

  return (
    <>
      <PageMeta title={`${isPaid ? 'Order Confirmed' : 'Order Received'} ${orderNumber}`} />

      <div className="container section">
        <div className="panel stack-lg" style={{ maxWidth: 780, margin: '0 auto', padding: 34 }}>
          <div style={{ textAlign: 'center' }}>
            {isUpi && isNotReceived ? (
              <AlertTriangle size={54} color="#EF4444" style={{ margin: '0 auto 14px' }} />
            ) : isUpi && isVerifying ? (
              <Clock size={54} color="#D4AF37" style={{ margin: '0 auto 14px' }} />
            ) : (
              <CheckCircle2 size={54} color="#22C55E" style={{ margin: '0 auto 14px' }} />
            )}
            <span className="eyebrow">
              {isPaid
                ? 'Payment Verified'
                : isNotReceived
                ? 'Payment Pending'
                : isVerifying
                ? 'Verifying Payment'
                : isUpi
                ? 'Awaiting UPI Payment'
                : 'Order Received'}
            </span>
            <h1 className="section-title">
              {isPaid
                ? 'Order Confirmed!'
                : isNotReceived
                ? 'Please Contact Us on WhatsApp'
                : isVerifying
                ? 'Checking Your Payment...'
                : isUpi
                ? 'Complete Payment to Confirm'
                : 'Thank You for Your Order!'}
            </h1>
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
              {isUpi && settings.upiId && (
                <UpiPaymentPanel
                  upiId={settings.upiId}
                  qrImage={settings.upiQrImage || '/images/upi-qr-9054916996.jpg'}
                  payeeName={settings.brandName}
                  whatsappNumber={settings.whatsappNumber}
                  amount={order.total}
                  orderNumber={order.orderNumber || orderNumber}
                  customerPhone={order.phone}
                  label="Pay via Official QR"
                  subNote="Scan the QR or open your UPI app, then upload your payment screenshot below so we can verify & confirm your order right away."
                  existingUtr={submittedUtr}
                  initialPaymentStatus={paymentStatus}
                  onStatusChange={(d) => {
                    if (d.paymentStatus) {
                      if (d.paymentStatus === 'paid' && paymentStatus !== 'paid') {
                        triggerCarLaunchCelebration();
                      }
                      setPaymentStatus(d.paymentStatus);
                    }
                    if (d.paymentUtr) setSubmittedUtr(d.paymentUtr);
                  }}
                />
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
