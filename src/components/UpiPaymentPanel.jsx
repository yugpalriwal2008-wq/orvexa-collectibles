import React, { useEffect, useState } from 'react';
import {
  Copy,
  Check,
  Smartphone,
  Upload,
  CheckCircle2,
  Clock,
  AlertTriangle,
  MessageCircle,
  ShieldCheck,
} from 'lucide-react';
import { buildWhatsAppUrl, compressImageWithMeta, formatINR } from '../lib/format';

export default function UpiPaymentPanel({
  upiId,
  qrImage = '/images/upi-qr-9054916996.jpg',
  payeeName = 'ORVEXA COLLECTIBLES',
  whatsappNumber,
  amount,
  orderNumber,
  customerPhone,
  label = 'Pay via UPI',
  subNote = '',
  existingUtr = '',
  initialPaymentStatus = 'pending_confirmation',
  isPreOrder = false,
  onStatusChange,
}) {
  const [copied, setCopied] = useState(false);
  const [utr, setUtr] = useState(existingUtr || '');
  const [proofFile, setProofFile] = useState(null);
  const [proofPreview, setProofPreview] = useState('');
  const [uploading, setUploading] = useState(false);
  const [paymentStatus, setPaymentStatus] = useState(initialPaymentStatus);
  const [rejectionNote, setRejectionNote] = useState('');
  const [savedUtr, setSavedUtr] = useState(existingUtr || '');
  const [error, setError] = useState('');

  const safeAmount = Math.max(0, Number(amount || 0));
  const amountStr = safeAmount.toFixed(2);
  const upiLink = `upi://pay?pa=${encodeURIComponent(upiId)}&pn=${encodeURIComponent(
    payeeName
  )}&am=${encodeURIComponent(amountStr)}&cu=INR&tn=${encodeURIComponent(
    `${orderNumber || 'ORX'}`
  )}`;

  const waHelpUrl = buildWhatsAppUrl(
    whatsappNumber,
    `Hi ${payeeName}, I need help verifying payment for ${isPreOrder ? 'Pre-Order' : 'Order'} *${orderNumber}* (${formatINR(safeAmount)})${savedUtr ? `. UTR: ${savedUtr}` : ''}.`
  );

  // Live poll while awaiting owner bank/UPI credit verification
  useEffect(() => {
    if (paymentStatus !== 'verification_pending' || !orderNumber || !customerPhone) return undefined;
    let active = true;
    const poll = async () => {
      try {
        const res = await fetch(
          `/api/orders/payment-status?orderNumber=${encodeURIComponent(orderNumber)}&phone=${encodeURIComponent(customerPhone)}`,
          { cache: 'no-store' }
        );
        if (!res.ok) return;
        const d = await res.json();
        if (!active) return;
        if (d.paymentStatus && d.paymentStatus !== paymentStatus) {
          setPaymentStatus(d.paymentStatus);
          if (d.rejectionNote) setRejectionNote(d.rejectionNote);
          if (d.paymentUtr) setSavedUtr(d.paymentUtr);
          if (onStatusChange) onStatusChange(d);
        }
      } catch {
        // ignore transient network blip
      }
    };
    const timer = setInterval(poll, 4000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [paymentStatus, orderNumber, customerPhone, onStatusChange]);

  async function handleCopyUpi() {
    try {
      await navigator.clipboard.writeText(upiId);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // ignore clipboard errors
    }
  }

  function handleFilePick(file) {
    if (!file) return;
    setError('');
    setProofFile(file);
    const url = URL.createObjectURL(file);
    setProofPreview(url);
  }

  async function handleSubmitProof(e) {
    e.preventDefault();
    if (!proofFile) {
      setError('Please upload a screenshot of your completed UPI payment.');
      return;
    }
    const cleanedUtr = utr.replace(/\s+/g, '').toUpperCase();
    if (cleanedUtr && !/^[A-Z0-9]{6,32}$/.test(cleanedUtr)) {
      setError('UTR / Transaction ID should be 6–32 letters or digits.');
      return;
    }
    setError('');
    setUploading(true);
    try {
      const { dataUrl } = await compressImageWithMeta(proofFile);
      const res = await fetch('/api/orders/submit-payment-proof', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderNumber,
          phone: customerPhone,
          dataUrl,
          utr: cleanedUtr,
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error || 'Could not upload screenshot.');
      setSavedUtr(json.paymentUtr || cleanedUtr);
      setPaymentStatus(json.paymentStatus || 'verification_pending');
      setProofFile(null);
      if (onStatusChange) onStatusChange(json);
    } catch (err) {
      setError(err?.message || 'Upload failed. Please try again.');
    } finally {
      setUploading(false);
    }
  }

  if (!upiId || safeAmount <= 0) return null;

  // Verified state — immediately shows Order / Advance Confirmed!
  if (paymentStatus === 'paid') {
    return (
      <div className="upi-pay-card" style={{ borderColor: 'rgba(34, 197, 94, 0.5)', background: 'rgba(34, 197, 94, 0.08)' }}>
        <div className="stack-sm" style={{ textAlign: 'center', padding: '10px 6px' }}>
          <CheckCircle2 size={44} color="#22C55E" style={{ margin: '0 auto' }} />
          <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.3rem', color: '#bbf7d0' }}>
            {isPreOrder ? 'Advance Verified — Pre-Order Confirmed!' : 'Payment Verified — Order Confirmed!'}
          </h3>
          <p className="muted" style={{ fontSize: '0.88rem' }}>
            We have received <strong>{formatINR(safeAmount)}</strong> for{' '}
            <strong className="mono" style={{ color: 'var(--ink-primary)' }}>{orderNumber}</strong>
            {savedUtr ? (
              <>
                {' '}
                (UTR: <span className="mono">{savedUtr}</span>)
              </>
            ) : null}
            . Your order is now moving to processing!
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="upi-pay-card">
      <div className="upi-pay-grid">
        {/* Left: User's real uploaded FamApp QR code */}
        <div className="upi-qr-col">
          <div className="upi-qr-box-real">
            <img
              src={qrImage}
              alt={`UPI QR code for ${upiId}`}
            />
          </div>
          <span className="muted" style={{ fontSize: '0.72rem', textAlign: 'center' }}>
            Scan with GPay · PhonePe · Paytm · FamApp
          </span>
        </div>

        {/* Right: Exact amount, copy UPI ID, app link, screenshot upload & live status */}
        <div className="stack-sm" style={{ flex: 1 }}>
          <div className="row-between" style={{ flexWrap: 'wrap', gap: 8 }}>
            <span className="eyebrow" style={{ marginBottom: 0 }}>{label}</span>
            <span className="mono" style={{ fontSize: '1.35rem', fontWeight: 700, color: 'var(--gold-bright)' }}>
              {formatINR(safeAmount)}
            </span>
          </div>

          {subNote && (
            <p className="muted" style={{ fontSize: '0.82rem', lineHeight: 1.5 }}>{subNote}</p>
          )}

          <div className="upi-id-row">
            <div>
              <div style={{ fontSize: '0.64rem', letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--ink-muted)', fontFamily: 'var(--font-mono)' }}>
                UPI ID
              </div>
              <div className="mono" style={{ fontWeight: 600, color: 'var(--ink-primary)', fontSize: '0.94rem' }}>
                {upiId}
              </div>
            </div>
            <button type="button" className="btn btn-outline btn-sm" onClick={handleCopyUpi}>
              {copied ? <Check size={14} color="#22C55E" /> : <Copy size={14} />}
              {copied ? 'Copied' : 'Copy'}
            </button>
          </div>

          <a href={upiLink} className="btn btn-outline btn-full btn-sm">
            <Smartphone size={15} />
            Open UPI App to Pay {formatINR(safeAmount)}
          </a>

          {/* Status banners */}
          {paymentStatus === 'verification_pending' && (
            <div className="stack-sm" style={{ marginTop: 6 }}>
              <div className="alert alert-info" style={{ padding: '12px 14px', fontSize: '0.84rem' }}>
                <Clock size={18} style={{ flexShrink: 0, marginTop: 2 }} />
                <div>
                  <strong>Screenshot Received — Verifying Payment...</strong>
                  <div style={{ marginTop: 4, fontSize: '0.8rem', opacity: 0.92 }}>
                    We&apos;re checking if <strong>{formatINR(safeAmount)}</strong> has been received in our UPI account. Keep this page open — your order confirmation will appear here automatically once verified.
                  </div>
                </div>
              </div>
              <a href={waHelpUrl} target="_blank" rel="noopener noreferrer" className="btn btn-whatsapp btn-sm btn-full">
                <MessageCircle size={15} />
                Need Instant Confirmation? Message on WhatsApp
              </a>
            </div>
          )}

          {paymentStatus === 'not_received' && (
            <div className="stack-sm" style={{ marginTop: 6 }}>
              <div className="alert alert-error" style={{ padding: '12px 14px', fontSize: '0.84rem' }}>
                <AlertTriangle size={18} style={{ flexShrink: 0, marginTop: 2 }} />
                <div>
                  <strong>Payment Not Received Yet</strong>
                  <div style={{ marginTop: 4, fontSize: '0.8rem' }}>
                    {rejectionNote || 'We could not confirm this payment in our UPI account yet. Please contact us on WhatsApp with your receipt or upload a clearer screenshot below.'}
                  </div>
                </div>
              </div>
              <a href={waHelpUrl} target="_blank" rel="noopener noreferrer" className="btn btn-whatsapp btn-sm btn-full">
                <MessageCircle size={15} />
                Contact Us on WhatsApp
              </a>
            </div>
          )}

          {/* Screenshot upload form */}
          {customerPhone && paymentStatus !== 'verification_pending' && (
            <form
              onSubmit={handleSubmitProof}
              className="stack-sm"
              style={{ borderTop: '1px solid rgba(212, 175, 55, 0.16)', paddingTop: 12, marginTop: 4 }}
            >
              <label style={{ fontSize: '0.78rem', color: 'var(--gold-champagne)', fontWeight: 600 }}>
                {paymentStatus === 'not_received'
                  ? 'Re-upload Payment Screenshot:'
                  : 'After paying, upload your payment screenshot:'}
              </label>

              <div className="row-gap" style={{ alignItems: 'center' }}>
                <label className="btn btn-outline btn-sm" style={{ cursor: 'pointer' }}>
                  <Upload size={14} />
                  {proofFile ? 'Change Screenshot' : 'Upload Payment Screenshot'}
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    hidden
                    onChange={(e) => handleFilePick(e.target.files?.[0])}
                  />
                </label>
                {proofPreview && (
                  <img
                    src={proofPreview}
                    alt="Selected payment screenshot"
                    style={{
                      width: 44,
                      height: 44,
                      objectFit: 'cover',
                      borderRadius: 6,
                      border: '1px solid rgba(212, 175, 55, 0.4)',
                    }}
                  />
                )}
              </div>

              <input
                className="input mono"
                style={{ fontSize: '0.84rem' }}
                placeholder="Optional: 12-digit UTR / Transaction ID"
                value={utr}
                onChange={(e) => setUtr(e.target.value.toUpperCase())}
                maxLength={32}
              />

              {error && <div style={{ color: '#fca5a5', fontSize: '0.78rem' }}>{error}</div>}

              <button
                type="submit"
                className="btn btn-primary btn-full"
                disabled={uploading || !proofFile}
              >
                {uploading ? 'Uploading & Submitting...' : 'Submit Screenshot & Verify Payment'}
              </button>

              <div className="muted" style={{ fontSize: '0.72rem', display: 'flex', alignItems: 'center', gap: 6 }}>
                <ShieldCheck size={13} color="#22C55E" />
                <span>Private &amp; encrypted — only visible to Orvexa Collectibles for verification.</span>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
