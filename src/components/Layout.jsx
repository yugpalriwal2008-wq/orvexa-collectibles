import React, { useState, useEffect } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Menu, X, ShoppingBag, MessageCircle, Volume2, VolumeX, LogOut } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useStore } from '../context/StoreContext';
import { useAuth } from '../context/AuthContext';
import AutomotiveFX from './AutomotiveFX';
import CustomerLoginModal from './CustomerLoginModal';
import { isSoundEnabled, setSoundEnabled, playRevBlip } from '../lib/carSound';
import { buildWhatsAppUrl } from '../lib/format';

export default function Layout({ children }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [soundOn, setSoundOn] = useState(() => isSoundEnabled());
  const { summary, clearCart } = useCart();
  const { settings, toast, showToast } = useStore();
  const { user, isVerifiedUser, logout } = useAuth();
  const location = useLocation();

  useEffect(() => {
    const sync = (e) => setSoundOn(Boolean(e.detail));
    window.addEventListener('orvexa:sound-change', sync);
    return () => window.removeEventListener('orvexa:sound-change', sync);
  }, []);

  function handleToggleSound() {
    const next = !soundOn;
    setSoundEnabled(next);
    if (next) playRevBlip();
  }

  useEffect(() => {
    setMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [location.pathname]);

  const waSupportUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    `Hi ${settings.brandName || 'Orvexa Collectibles'}, I'd like help finding a die-cast model.`
  );

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <AutomotiveFX />
      {settings.announcementText && (
        <div className="announcement-bar">{settings.announcementText}</div>
      )}

      {settings.showDemoNotice && !location.pathname.startsWith('/admin') && (
        <div className="demo-strip" role="status">
          <div className="demo-strip-inner">
            <span>
              <strong>Preview Catalogue:</strong> Current listings display sample prices &amp;
              stock. Contact us on WhatsApp for live availability.
            </span>
          </div>
        </div>
      )}

      <header className="site-header">
        <div className="container nav-inner">
          <Link to="/" className="brand-mark" aria-label="ORVEXA COLLECTIBLES Home">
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
            <div className="brand-text">
              <span className="brand-name">ORVEXA</span>
              <span className="brand-sub">COLLECTIBLES</span>
            </div>
          </Link>

          <nav className="nav-links" aria-label="Primary navigation">
            <NavLink to="/" end className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              Home
            </NavLink>
            <NavLink to="/shop" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              Shop
            </NavLink>
            <NavLink to="/pre-orders" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              Pre-Orders
            </NavLink>
            <NavLink to="/track-order" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              Track Order
            </NavLink>
            <NavLink to="/about" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              About
            </NavLink>
            <NavLink to="/contact" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              Contact
            </NavLink>
          </nav>

          <div className="nav-actions">
            <button
              type="button"
              className="icon-btn"
              onClick={handleToggleSound}
              aria-label={soundOn ? 'Mute engine sound effects' : 'Enable engine sound effects'}
              title={soundOn ? 'Engine SFX: ON (click to mute)' : 'Engine SFX: OFF (click to enable)'}
              data-no-car-sfx="true"
              id="nav-sound-toggle"
            >
              {soundOn ? <Volume2 size={17} color="#D4AF37" /> : <VolumeX size={17} />}
            </button>

            {user && isVerifiedUser && (
              <button
                type="button"
                className="nav-user-pill"
                onClick={async () => {
                  await clearCart({ release: true });
                  await logout();
                  showToast('Signed out & cart released');
                }}
                title={`Signed in as ${user.displayName || user.email || 'Collector'} · Click to sign out`}
                id="nav-user-signout"
              >
                <span className="nav-user-avatar">
                  {(user.displayName || user.email || 'C').charAt(0).toUpperCase()}
                </span>
                <span className="nav-user-name">
                  {(user.displayName || user.email || 'Collector').split(' ')[0]}
                </span>
                <LogOut size={13} />
              </button>
            )}

            <Link to="/cart" className="icon-btn" aria-label="Shopping Cart" id="nav-cart-btn">
              <ShoppingBag size={18} />
              {summary.count > 0 && <span className="cart-badge">{summary.count}</span>}
            </Link>

            <button
              type="button"
              className="icon-btn mobile-menu-btn"
              onClick={() => setMenuOpen((o) => !o)}
              aria-label="Toggle navigation menu"
              id="mobile-menu-toggle"
            >
              {menuOpen ? <X size={19} /> : <Menu size={19} />}
            </button>
          </div>
        </div>
      </header>

      {menuOpen && (
        <div className="mobile-drawer" role="dialog" aria-label="Mobile Navigation">
          <Link to="/">Home</Link>
          <Link to="/shop">Shop Collection</Link>
          <Link to="/pre-orders">Pre-Orders</Link>
          <Link to="/shop?filter=new">New Arrivals</Link>
          <Link to="/track-order">Track Your Order</Link>
          <Link to="/about">About Us</Link>
          <Link to="/contact">Contact Us</Link>
          <Link to="/shipping-policy">Shipping Policy</Link>
          <Link to="/faq">FAQ</Link>
        </div>
      )}

      <main style={{ flex: 1 }}>{children}</main>

      <footer className="site-footer">
        <div className="container">
          <div className="footer-grid">
            <div>
              <div className="brand-mark" style={{ marginBottom: 14 }}>
                <div className="brand-icon" aria-hidden="true">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                    <path
                      d="M12 2.5L20 7V17L12 21.5L4 17V7L12 2.5Z"
                      stroke="#D4AF37"
                      strokeWidth="1.8"
                    />
                    <circle cx="12" cy="12" r="4.2" stroke="#F3E2A9" strokeWidth="1.9" />
                  </svg>
                </div>
                <div className="brand-text">
                  <span className="brand-name">ORVEXA</span>
                  <span className="brand-sub">COLLECTIBLES</span>
                </div>
              </div>
              <p className="muted" style={{ fontSize: '0.88rem', maxWidth: 320, lineHeight: 1.65 }}>
                Curated die-cast model cars and scale collectibles delivered safely across India
                in collector-grade protective packaging.
              </p>
              <a
                href={waSupportUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-whatsapp btn-sm"
                style={{ marginTop: 18 }}
              >
                <MessageCircle size={15} />
                WhatsApp Support
              </a>
            </div>

            <div>
              <h4 className="footer-heading">Categories</h4>
              <ul className="footer-links">
                <li><Link to="/shop?category=hot-wheels-mainlines">Hot Wheels Mainlines</Link></li>
                <li><Link to="/shop?category=hot-wheels-premium">Hot Wheels Premium</Link></li>
                <li><Link to="/shop?category=super-treasure-hunts">Super Treasure Hunts</Link></li>
                <li><Link to="/shop?category=mini-gt">Mini GT</Link></li>
                <li><Link to="/shop?category=bburago">Bburago</Link></li>
                <li><Link to="/shop?category=matchbox">Matchbox</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="footer-heading">Customer Care</h4>
              <ul className="footer-links">
                <li><Link to="/pre-orders">Pre-Orders</Link></li>
                <li><Link to="/track-order">Track Your Order</Link></li>
                <li><Link to="/shipping-policy">Shipping Policy</Link></li>
                <li><Link to="/refund-policy">Return &amp; Refund Policy</Link></li>
                <li><Link to="/faq">Frequently Asked Questions</Link></li>
                <li><Link to="/about">About Orvexa</Link></li>
                <li><Link to="/contact">Contact Us</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="footer-heading">Reach Us</h4>
              <div className="stack-sm" style={{ fontSize: '0.88rem', color: 'var(--ink-secondary)' }}>
                <span>{settings.city}</span>
                <span>{settings.supportPhone}</span>
                <span>{settings.supportEmail}</span>
                <span>Instagram: {settings.instagramHandle}</span>
              </div>
            </div>
          </div>

          <div className="footer-bottom">
            <p>© {new Date().getFullYear()} {settings.brandName}. All rights reserved.</p>
            <p style={{ maxWidth: 620 }}>
              Independent retailer notice: Orvexa Collectibles is an independent die-cast retail
              store and is not officially affiliated with, endorsed by, or sponsored by Hot Wheels,
              Mattel, Mini GT, Bburago, Matchbox, or any vehicle manufacturer. All brand names are
              used strictly to identify authentic products.
            </p>
          </div>
        </div>
      </footer>

      <a
        href={waSupportUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="wa-fab"
        aria-label="Chat on WhatsApp with Orvexa Collectibles"
        id="floating-whatsapp-btn"
      >
        <MessageCircle size={20} />
        <span>WhatsApp</span>
      </a>

      {toast && (
        <div className="toast" role="status" aria-live="polite">
          <span
            style={{
              width: 8,
              height: 8,
              borderRadius: '50%',
              background: 'var(--accent-orange)',
            }}
          />
          {toast}
        </div>
      )}

      <CustomerLoginModal />
    </div>
  );
}
