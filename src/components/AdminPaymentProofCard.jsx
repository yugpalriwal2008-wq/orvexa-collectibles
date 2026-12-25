import React, { useEffect, useState } from 'react';
import { CheckCircle2, XCircle, Eye, X, Clock, AlertTriangle } from 'lucide-react';

export default function AdminPaymentProofCard({ record, getIdToken, onVerify }) {
  const [imgUrl, setImgUrl] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [busy, setBusy] = useState('');

  useEffect(() => {
    let active = true;
    let objUrl = '';
    if (!record.paymentProofId) {
      setImgUrl('');
      return undefined;
    }
    (async () => {
      try {
        const token = await getIdToken();
        if (!token) return;
        const res = await fetch(`/api/admin/payment-proof/${encodeURIComponent(record.paymentProofId)}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) return;
        const blob = await res.blob();
        if (!active) return;
        objUrl = URL.createObjectURL(blob);
        setImgUrl(objUrl);
      } catch {
        // ignore thumbnail fetch error
      }
    })();
    return () => {
      active = false;
      if (objUrl) URL.revokeObjectURL(objUrl);
    };
  }, [record.paymentProofId, getIdToken]);

  const showBlock =
    Boolean(record.paymentProofId) ||
    Boolean(record.paymentUtr) ||
    record.paymentStatus === 'verification_pending' ||
    record.paymentStatus === 'not_received' ||
    record.paymentStatus === 'paid';

  if (!showBlock) return null;

  const isPaid = record.paymentStatus === 'paid';
  const isNotReceived = record.paymentStatus === 'not_received';
  const isPending = record.paymentStatus === 'verification_pending' || (!isPaid && !isNotReceived && (record.paymentProofId || record.paymentUtr));

  async function trigger(action) {
    if (action === 'reject') {
      const ok = window.confirm(
        'Mark this payment as NOT received?\n\nThe customer screen will ask them to contact you on WhatsApp.'
      );
      if (!ok) return;
    }
    setBusy(action);
    try {
      await onVerify(record.id, action);
    } finally {
      setBusy('');
    }
  }

  return (
    <>
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
          padding: '12px 14px',
          borderRadius: 'var(--radius-sm)',
          background: isPaid
            ? 'rgba(34, 197, 94, 0.08)'
            : isNotReceived
            ? 'rgba(239, 68, 68, 0.08)'
            : 'rgba(212, 175, 55, 0.08)',
          border: `1px solid ${
            isPaid
              ? 'rgba(34, 197, 94, 0.35)'
              : isNotReceived
              ? 'rgba(239, 68, 68, 0.35)'
              : 'rgba(212, 175, 55, 0.32)'
          }`,
        }}
      >
        <div className="row-gap" style={{ alignItems: 'center', gap: 12 }}>
          {imgUrl && (
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              style={{
                padding: 0,
                border: '1px solid rgba(212, 175, 55, 0.45)',
                borderRadius: 6,
                overflow: 'hidden',
                cursor: 'pointer',
                background: '#09090b',
                display: 'block',
              }}
              title="View full payment screenshot"
            >
              <img
                src={imgUrl}
                alt="Payment screenshot thumbnail"
                style={{ width: 52, height: 52, objectFit: 'cover', display: 'block' }}
              />
            </button>
          )}
          <div style={{ fontSize: '0.82rem' }}>
            <div className="row-gap" style={{ gap: 6, fontWeight: 600 }}>
              {isPaid ? (
                <>
                  <CheckCircle2 size={15} color="#22C55E" />
                  <span style={{ color: '#bbf7d0' }}>Payment Verified</span>
                </>
              ) : isNotReceived ? (
                <>
                  <AlertTriangle size={15} color="#EF4444" />
                  <span style={{ color: '#fecaca' }}>Marked Not Received</span>
                </>
              ) : (
                <>
                  <Clock size={15} color="#D4AF37" />
                  <span style={{ color: 'var(--gold-champagne)' }}>Awaiting Payment Verification</span>
                </>
              )}
            </div>
            {record.paymentUtr && (
              <div className="muted" style={{ marginTop: 2 }}>
                UTR: <span className="mono" style={{ color: 'var(--ink-primary)' }}>{record.paymentUtr}</span>
              </div>
            )}
            {imgUrl && (
              <button
                type="button"
                className="btn-ghost btn-sm"
                style={{ padding: '2px 0', fontSize: '0.74rem', marginTop: 2 }}
                onClick={() => setModalOpen(true)}
              >
                <Eye size={12} /> View Screenshot
              </button>
            )}
          </div>
        </div>

        {(isPending || isNotReceived) && (
          <div className="row-gap">
            <button
              type="button"
              className="btn btn-sm"
              style={{ background: '#16a34a', color: '#fff', border: 'none' }}
              disabled={Boolean(busy)}
              onClick={() => trigger('approve')}
            >
              <CheckCircle2 size={14} /> {busy === 'approve' ? 'Approving...' : 'Approve Payment'}
            </button>
            {!isNotReceived && (
              <button
                type="button"
                className="btn btn-outline btn-sm"
                style={{ borderColor: 'rgba(239, 68, 68, 0.45)', color: '#fca5a5' }}
                disabled={Boolean(busy)}
                onClick={() => trigger('reject')}
              >
                <XCircle size={14} /> {busy === 'reject' ? 'Updating...' : 'Not Received'}
              </button>
            )}
          </div>
        )}
      </div>

      {modalOpen && imgUrl && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="modal-card stack-sm"
            style={{ maxWidth: 520, textAlign: 'center' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="row-between">
              <strong style={{ fontFamily: 'var(--font-display)' }}>
                Payment Screenshot {record.orderNumber || record.bookingNumber}
              </strong>
              <button
                type="button"
                className="icon-btn"
                style={{ width: 32, height: 32 }}
                onClick={() => setModalOpen(false)}
              >
                <X size={16} />
              </button>
            </div>
            <img
              src={imgUrl}
              alt="Full payment screenshot"
              style={{ width: '100%', maxHeight: '72vh', objectFit: 'contain', borderRadius: 8, background: '#09090b' }}
            />
            {record.paymentUtr && (
              <div className="mono muted" style={{ fontSize: '0.84rem' }}>
                UTR: {record.paymentUtr}
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
