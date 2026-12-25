import React from 'react';
import { Link } from 'react-router-dom';
import { CalendarClock, ArrowRight } from 'lucide-react';
import { formatINR, PREORDER_LISTING_STATUS_META } from '../lib/format';

export default function PreOrderCard({ preorder }) {
  const statusMeta =
    PREORDER_LISTING_STATUS_META[preorder.status] || PREORDER_LISTING_STATUS_META.open;
  const slots = Number(preorder.slots || 0);
  const isClosed = preorder.status === 'closed' || slots <= 0;
  const total =
    Number(preorder.totalPriceInr) ||
    Number(preorder.advanceInr || 0) + Number(preorder.balanceInr || 0);

  return (
    <article className="product-card" id={`preorder-${preorder.slug}`}>
      <Link to={`/pre-order/${preorder.slug}`} className="product-media" aria-label={preorder.name}>
        <img
          src={preorder.images?.[0] || '/images/hero-diecast.jpg'}
          alt={preorder.name}
          loading="lazy"
        />
      </Link>

      <div className="product-body">
        <div className="row-between" style={{ gap: 6, marginBottom: 6, flexWrap: 'wrap' }}>
          <span className="product-brand" style={{ marginBottom: 0 }}>
            {preorder.brand} · {preorder.scale || '1:64'}
          </span>
          <span
            className={`tag ${isClosed ? 'tag-oos' : preorder.status === 'closing_soon' ? 'tag-hot' : 'tag-new'}`}
          >
            {isClosed ? 'Closed' : statusMeta.label}
          </span>
        </div>

        <Link to={`/pre-order/${preorder.slug}`}>
          <h3 className="product-name">{preorder.name}</h3>
        </Link>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 7,
            fontSize: '0.78rem',
            color: 'var(--gold-champagne)',
            background: 'rgba(212, 175, 55, 0.08)',
            border: '1px solid rgba(212, 175, 55, 0.22)',
            borderRadius: 'var(--radius-sm)',
            padding: '6px 10px',
            marginBottom: 14,
          }}
        >
          <CalendarClock size={14} style={{ flexShrink: 0, color: 'var(--gold-primary)' }} />
          <span>
            <strong style={{ color: 'var(--gold-primary)' }}>ETA:</strong> {preorder.eta}
          </span>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: 8,
            padding: '10px 12px',
            borderRadius: 'var(--radius-sm)',
            background: '#0b0b0d',
            border: '1px solid rgba(255, 255, 255, 0.06)',
            marginBottom: 14,
          }}
        >
          <div>
            <div style={{ fontSize: '0.64rem', fontFamily: 'var(--font-mono)', letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--gold-primary)' }}>
              Advance Now
            </div>
            <div className="mono" style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--gold-champagne)', marginTop: 2 }}>
              {formatINR(preorder.advanceInr)}
            </div>
          </div>
          <div style={{ borderLeft: '1px solid rgba(255,255,255,0.08)', paddingLeft: 10 }}>
            <div style={{ fontSize: '0.64rem', fontFamily: 'var(--font-mono)', letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--ink-muted)' }}>
              On Arrival
            </div>
            <div className="mono" style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--ink-primary)', marginTop: 2 }}>
              {formatINR(preorder.balanceInr)}
            </div>
          </div>
        </div>

        <div className="row-between" style={{ fontSize: '0.78rem', marginBottom: 12 }}>
          <span className="muted">
            Total: <strong className="mono" style={{ color: 'var(--ink-primary)' }}>{formatINR(total)}</strong>
          </span>
          <span className={`stock-dot ${isClosed ? 'out' : slots <= 2 ? 'low' : ''}`}>
            {isClosed ? 'Out of stock' : slots === 1 ? '1 in stock' : `${slots} pcs in stock`}
          </span>
        </div>

        <Link
          to={`/pre-order/${preorder.slug}`}
          className={`btn ${isClosed ? 'btn-outline' : 'btn-primary'} btn-sm btn-full`}
        >
          {isClosed ? 'View Details' : 'BOOK YOURS'}
          <ArrowRight size={14} />
        </Link>
      </div>
    </article>
  );
}
