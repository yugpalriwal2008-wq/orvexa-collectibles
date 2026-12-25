import React, { useEffect, useMemo, useState } from 'react';
import { CalendarClock, Search, MessageCircle, ShieldCheck, PackageCheck } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import PreOrderCard from '../components/PreOrderCard';
import PageMeta from '../components/PageMeta';
import { buildWhatsAppUrl } from '../lib/format';

export default function PreOrdersPage() {
  const { settings } = useStore();
  const [preorders, setPreorders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  useEffect(() => {
    let active = true;
    fetch('/api/preorders')
      .then(async (r) => {
        const j = await r.json().catch(() => ({}));
        if (!r.ok) throw new Error(j.error || 'Could not load pre-orders.');
        return j;
      })
      .then((d) => {
        if (active) setPreorders(Array.isArray(d.preorders) ? d.preorders : []);
      })
      .catch((err) => {
        if (active) setError(err?.message || 'Unable to load pre-orders.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return preorders.filter((p) => {
      if (statusFilter !== 'all' && p.status !== statusFilter) return false;
      if (q) {
        const hay = `${p.name} ${p.brand} ${p.scale} ${p.eta} ${p.description}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [preorders, query, statusFilter]);

  return (
    <>
      <PageMeta
        title="Pre-Orders"
        description="Reserve upcoming die-cast model releases with transparent ETA, small advance booking, and balance payment on arrival across India."
      />

      <div className="shop-header">
        <div className="container">
          <span className="eyebrow">Upcoming Drops</span>
          <h1 className="section-title">Pre-Order Reservations</h1>
          <p className="section-subtitle">
            Lock in upcoming die-cast releases before they sell out. Pay a small booking advance now
            and settle the remaining balance only when the model arrives.
          </p>
        </div>
      </div>

      <div className="container section-sm">
        {/* How Pre-Orders Work */}
        <div className="pillars-grid" style={{ marginBottom: 38 }}>
          <div className="pillar-card" style={{ padding: 22 }}>
            <div className="pillar-index">
              <span>01</span>
              <ShieldCheck size={17} color="var(--gold-primary)" />
            </div>
            <h2 className="pillar-title" style={{ fontSize: '1.04rem' }}>Reserve With Advance</h2>
            <p className="pillar-desc" style={{ fontSize: '0.86rem' }}>
              Select your model, check the ETA and split pricing, and book your slot with the listed
              advance amount via UPI / WhatsApp.
            </p>
          </div>
          <div className="pillar-card" style={{ padding: 22 }}>
            <div className="pillar-index">
              <span>02</span>
              <CalendarClock size={17} color="var(--gold-champagne)" />
            </div>
            <h2 className="pillar-title" style={{ fontSize: '1.04rem' }}>Import &amp; ETA Updates</h2>
            <p className="pillar-desc" style={{ fontSize: '0.86rem' }}>
              Track your reservation ID (<span className="mono">ORX-PO-...</span>) anytime on our
              Track Order page while we source and inspect your casting.
            </p>
          </div>
          <div className="pillar-card" style={{ padding: 22 }}>
            <div className="pillar-index">
              <span>03</span>
              <PackageCheck size={17} color="var(--gold-primary)" />
            </div>
            <h2 className="pillar-title" style={{ fontSize: '1.04rem' }}>Pay Balance on Arrival</h2>
            <p className="pillar-desc" style={{ fontSize: '0.86rem' }}>
              Once your model lands, we notify you on WhatsApp with photos. Settle the balance and
              we dispatch immediately in protective packaging.
            </p>
          </div>
        </div>

        <div className="shop-toolbar">
          <div className="search-box">
            <Search size={17} />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search pre-orders by model, brand, or ETA..."
              aria-label="Search pre-orders"
              id="preorder-search-input"
            />
          </div>

          <select
            className="select"
            style={{ width: 'auto', minWidth: 170 }}
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter pre-order status"
          >
            <option value="all">Status: All</option>
            <option value="open">Open for Booking</option>
            <option value="closing_soon">Closing Soon</option>
            <option value="closed">Closed / Full</option>
          </select>
        </div>

        {error && (
          <div className="alert alert-error" style={{ marginBottom: 20 }}>
            {error}
          </div>
        )}

        {loading ? (
          <div className="panel muted">Loading upcoming pre-orders...</div>
        ) : filtered.length === 0 ? (
          <div className="panel stack-md" style={{ textAlign: 'center', padding: 56 }}>
            <CalendarClock size={38} color="var(--gold-primary)" style={{ margin: '0 auto' }} />
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.35rem' }}>
              {preorders.length === 0 ? 'New Pre-Order Drops Coming Soon' : 'No matching pre-orders'}
            </h2>
            <p className="muted" style={{ maxWidth: 460, margin: '0 auto' }}>
              {preorders.length === 0
                ? 'Looking for a specific upcoming release? Message us on WhatsApp and we can check slot availability for you.'
                : 'Try clearing your search or status filter.'}
            </p>
            <div className="row-gap" style={{ justifyContent: 'center' }}>
              <a
                href={buildWhatsAppUrl(
                  settings.whatsappNumber,
                  `Hi ${settings.brandName}, I'd like to request a pre-order slot for an upcoming die-cast model.`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-whatsapp btn-sm"
              >
                <MessageCircle size={15} />
                Request a Model on WhatsApp
              </a>
            </div>
          </div>
        ) : (
          <div className="products-grid-3">
            {filtered.map((po) => (
              <PreOrderCard key={po.id} preorder={po} />
            ))}
          </div>
        )}
      </div>
    </>
  );
}
