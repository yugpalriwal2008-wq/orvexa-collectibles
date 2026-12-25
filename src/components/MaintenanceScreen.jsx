import React from 'react';
import { Link } from 'react-router-dom';
import { MessageCircle, PackageSearch, Wrench } from 'lucide-react';
import PageMeta from './PageMeta';
import { useStore } from '../context/StoreContext';
import { buildWhatsAppUrl } from '../lib/format';

export default function MaintenanceScreen() {
  const { settings } = useStore();
  const waUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    `Hi ${settings.brandName || 'Orvexa Collectibles'}, I saw the store is under maintenance and have a quick enquiry.`
  );

  return (
    <div className="maintenance-page">
      <PageMeta
        title="Under Maintenance"
        description="ORVEXA COLLECTIBLES is temporarily under maintenance. Orders are paused and will reopen shortly."
      />
      <div className="maintenance-glow" aria-hidden="true" />
      <div className="maintenance-card">
        <div className="brand-mark" style={{ justifyContent: 'center', marginBottom: 28 }}>
          <div className="brand-icon" aria-hidden="true">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <path
                d="M12 2.5L20 7V17L12 21.5L4 17V7L12 2.5Z"
                stroke="#D4AF37"
                strokeWidth="1.8"
              />
              <circle cx="12" cy="12" r="4.2" stroke="#F3E2A9" strokeWidth="1.9" />
            </svg>
          </div>
          <div className="brand-text" style={{ textAlign: 'left' }}>
            <span className="brand-name">ORVEXA</span>
            <span className="brand-sub">COLLECTIBLES</span>
          </div>
        </div>

        <div className="maintenance-pill">
          <Wrench size={13} />
          <span>Scheduled Maintenance</span>
        </div>

        <h1 className="maintenance-title">
          WE&apos;LL BE <span className="gold-text">BACK SOON.</span>
        </h1>

        <p className="maintenance-copy">
          {settings.maintenanceMessage ||
            "We're updating our showroom and curating new die-cast arrivals. Orders and pre-orders are temporarily paused and will reopen shortly."}
        </p>

        <div className="maintenance-status-box">
          <span className="maintenance-dot" aria-hidden="true" />
          <span>New orders &amp; pre-orders are temporarily closed</span>
        </div>

        <div className="maintenance-actions">
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-whatsapp btn-lg"
          >
            <MessageCircle size={18} />
            Contact on WhatsApp
          </a>
          <Link to="/track-order" className="btn btn-outline btn-lg">
            <PackageSearch size={18} />
            Track Existing Order
          </Link>
        </div>

        <p className="maintenance-foot">
          Already placed an order or pre-order? Your reservation is safe and can still be tracked
          anytime using your Order / Booking ID and mobile number.
        </p>
        <p className="maintenance-disclaimer">
          {settings.brandName || 'ORVEXA COLLECTIBLES'} is an independent die-cast retailer and is
          not officially affiliated with Hot Wheels, Mattel, Mini GT, Bburago, or Matchbox.
        </p>
      </div>
    </div>
  );
}
