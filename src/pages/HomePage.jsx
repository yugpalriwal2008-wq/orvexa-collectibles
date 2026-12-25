import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ShieldCheck,
  Tag,
  Package,
  Truck,
  Sparkles,
  Headphones,
  CalendarClock,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import ProductCard from '../components/ProductCard';
import PreOrderCard from '../components/PreOrderCard';
import PageMeta from '../components/PageMeta';
import { formatINR } from '../lib/format';

const WHY_PILLARS = [
  {
    idx: '01',
    title: 'Authentic Die-Cast Models',
    desc: 'Every casting is sourced directly through verified retail channels—never bootlegs or repacks.',
    icon: ShieldCheck,
  },
  {
    idx: '02',
    title: 'Competitive Pricing',
    desc: 'Fair collector pricing in INR with transparent shipping and zero surprise handling fees.',
    icon: Tag,
  },
  {
    idx: '03',
    title: 'Collector-Grade Packaging',
    desc: 'Bubble-wrapped inside rigid corrugated outer boxes so cards, blisters, and display sleeves arrive crisp.',
    icon: Package,
  },
  {
    idx: '04',
    title: 'Pan-India Shipping',
    desc: 'Reliable courier coverage across metros, tier-2, and tier-3 cities with live order tracking.',
    icon: Truck,
  },
  {
    idx: '05',
    title: 'Regular New Arrivals',
    desc: 'Fresh mainlines, premium releases, Mini GT drops, and rare chase models added frequently.',
    icon: Sparkles,
  },
  {
    idx: '06',
    title: 'Direct WhatsApp Support',
    desc: 'Real collector support for condition photos, combined shipping, and quick order updates.',
    icon: Headphones,
  },
];

export default function HomePage() {
  const { products, categories, settings, loading } = useStore();
  const [preorders, setPreorders] = useState([]);

  useEffect(() => {
    fetch('/api/preorders')
      .then((r) => (r.ok ? r.json() : { preorders: [] }))
      .then((d) => setPreorders(Array.isArray(d.preorders) ? d.preorders.slice(0, 3) : []))
      .catch(() => setPreorders([]));
  }, []);

  const newArrivals = products.filter((p) => p.isNewArrival).slice(0, 4);
  const bestSellers = products.filter((p) => p.isBestSeller).slice(0, 4);
  const displayNew = newArrivals.length ? newArrivals : products.slice(0, 4);
  const displayBest = bestSellers.length ? bestSellers : products.slice(0, 4);

  return (
    <>
      <PageMeta
        title="Drive Your Passion. Own the Legend."
        description="Shop Hot Wheels, Mini GT, Bburago, Matchbox, and rare die-cast scale model cars across India at ORVEXA COLLECTIBLES."
      />

      {/* Hero Section */}
      <section className="hero">
        <img
          src="/images/hero-diecast.jpg"
          alt="Three black and champagne-gold die-cast supercar scale models on a glossy black marble plinth"
          className="hero-bg"
        />
        <div className="hero-scrim" aria-hidden="true" />
        <div className="container">
          <div className="hero-content">
            <span className="hero-kicker">India&apos;s Curated Die-Cast Showroom</span>
            <h1 className="hero-title">
              DRIVE YOUR PASSION.
              <br />
              OWN THE LEGEND.
            </h1>
            <p className="hero-subtitle">
              Discover premium die-cast models from the world&apos;s most iconic automotive brands.
              Curated for enthusiasts, collectors, and everyday fans across India.
            </p>
            <div className="hero-actions">
              <Link to="/shop" className="btn btn-primary btn-lg" id="hero-shop-btn">
                Shop Collection
                <ArrowRight size={17} />
              </Link>
              <Link
                to="/shop?filter=new"
                className="btn btn-outline btn-lg"
                id="hero-new-arrivals-btn"
              >
                Explore New Arrivals
              </Link>
            </div>

            <div className="hero-meta-bar">
              <div className="hero-meta-item">
                <span className="hero-meta-label">Free Shipping</span>
                <span className="hero-meta-value">
                  Above {formatINR(settings.freeShippingThreshold)}
                </span>
              </div>
              <div className="hero-meta-item">
                <span className="hero-meta-label">Packing Standard</span>
                <span className="hero-meta-value">Rigid Collector Box</span>
              </div>
              <div className="hero-meta-item">
                <span className="hero-meta-label">Direct Ordering</span>
                <span className="hero-meta-value">Checkout or WhatsApp</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Categories */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="eyebrow">Curated Lineup</span>
              <h2 className="section-title">Featured Categories</h2>
              <p className="section-subtitle">
                From pocket 1:64 icons to large-scale exotic showpieces, explore every shelf in our
                garage.
              </p>
            </div>
            <Link to="/shop" className="btn btn-outline btn-sm">
              View All Models
              <ArrowRight size={15} />
            </Link>
          </div>

          <div className="categories-grid">
            {categories.map((cat) => (
              <Link
                key={cat.id}
                to={`/shop?category=${cat.slug}`}
                className={`category-card ${cat.slug === 'other-collectibles' ? 'span-full' : ''}`}
                id={`cat-card-${cat.slug}`}
              >
                <div className="category-card-media">
                  <img
                    src={cat.image || '/images/cat-hypercar.jpg'}
                    alt={cat.name}
                    className="category-card-img"
                    loading="lazy"
                  />
                </div>
                <div className="category-card-body">
                  <div>
                    <h3 className="category-card-title">{cat.name}</h3>
                    <p className="category-card-sub">{cat.subtitle}</p>
                  </div>
                  <span
                    className="category-card-arrow"
                    style={{
                      color:
                        cat.accent === '#00A8FF' || cat.accent === '#E8D59B'
                          ? 'var(--gold-champagne)'
                          : 'var(--gold-bright)',
                    }}
                  >
                    Browse
                    <ArrowRight size={13} />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* New Arrivals */}
      <section className="section" style={{ background: 'rgba(12, 12, 14, 0.72)', borderTop: '1px solid var(--border-subtle)', borderBottom: '1px solid var(--border-subtle)' }}>
        <div className="container">
          <div className="section-header">
            <div>
              <span className="eyebrow blue">Fresh Drops</span>
              <h2 className="section-title">New Arrivals</h2>
              <p className="section-subtitle">
                Recently added castings ready for dispatch across India.
              </p>
            </div>
            <Link to="/shop?filter=new" className="btn btn-outline btn-sm">
              See All New
              <ArrowRight size={15} />
            </Link>
          </div>

          {loading ? (
            <p className="muted">Loading latest drops...</p>
          ) : (
            <div className={`products-grid ${displayNew.length < 4 ? 'products-grid-sparse' : ''}`}>
              {displayNew.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Best Sellers */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="eyebrow">Collector Picks</span>
              <h2 className="section-title">Best Sellers</h2>
              <p className="section-subtitle">
                Standout castings chosen by enthusiasts for finish, stance, and detail.
              </p>
            </div>
            <Link to="/shop?sort=popular" className="btn btn-outline btn-sm">
              Explore Full Catalogue
              <ArrowRight size={15} />
            </Link>
          </div>

          {loading ? (
            <p className="muted">Loading collection...</p>
          ) : (
            <div className={`products-grid ${displayBest.length < 4 ? 'products-grid-sparse' : ''}`}>
              {displayBest.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Pre-Orders Spotlight */}
      <section
        className="section"
        style={{
          background: 'linear-gradient(180deg, rgba(212, 175, 55, 0.04) 0%, rgba(12, 12, 14, 0.8) 100%)',
          borderTop: '1px solid var(--border-subtle)',
          borderBottom: '1px solid var(--border-subtle)',
        }}
      >
        <div className="container">
          <div className="section-header">
            <div>
              <span className="eyebrow">Reserve Early</span>
              <h2 className="section-title">Upcoming Pre-Orders</h2>
              <p className="section-subtitle">
                Book incoming releases with a small advance now — check each model&apos;s ETA and
                pay the remaining balance only upon arrival.
              </p>
            </div>
            <Link to="/pre-orders" className="btn btn-outline btn-sm" id="home-preorders-link">
              View All Pre-Orders
              <ArrowRight size={15} />
            </Link>
          </div>

          {preorders.length > 0 ? (
            <div className="products-grid-3">
              {preorders.map((po) => (
                <PreOrderCard key={po.id} preorder={po} />
              ))}
            </div>
          ) : (
            <div
              className="panel row-between"
              style={{ flexWrap: 'wrap', gap: 18, padding: '28px 30px' }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <CalendarClock size={28} color="var(--gold-primary)" style={{ flexShrink: 0 }} />
                <div>
                  <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.1rem' }}>
                    Fresh Pre-Order Allocations Opening Soon
                  </h3>
                  <p className="muted" style={{ fontSize: '0.88rem', marginTop: 3 }}>
                    Browse our Pre-Orders page or request a specific upcoming casting on WhatsApp.
                  </p>
                </div>
              </div>
              <Link to="/pre-orders" className="btn btn-primary btn-sm">
                Explore Pre-Orders
                <ArrowRight size={14} />
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* Why Orvexa Collectibles */}
      <section className="section" style={{ borderTop: '1px solid var(--border-subtle)' }}>
        <div className="container">
          <div className="section-header">
            <div>
              <span className="eyebrow blue">The Orvexa Standard</span>
              <h2 className="section-title">Why Orvexa Collectibles?</h2>
              <p className="section-subtitle">
                Built by collectors, for collectors—every detail from sourcing to unboxing is
                designed around protecting your scale models.
              </p>
            </div>
          </div>

          <div className="pillars-grid">
            {WHY_PILLARS.map(({ idx, title, desc, icon: Icon }) => (
              <div key={idx} className="pillar-card">
                <div className="pillar-index">
                  <span>{idx}</span>
                  <Icon size={18} color="var(--accent-blue)" />
                </div>
                <h3 className="pillar-title">{title}</h3>
                <p className="pillar-desc">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Call to Action Banner */}
      <section className="section" style={{ paddingTop: 20 }}>
        <div className="container">
          <div className="cta-banner">
            <img
              src="/images/cta-showcase.jpg"
              alt="Illuminated luxury die-cast collector display shelf"
              loading="lazy"
            />
            <div className="cta-banner-scrim" aria-hidden="true" />
            <div className="cta-banner-content">
              <span className="eyebrow">Build Your Garage</span>
              <h2 className="section-title" style={{ marginBottom: 16 }}>
                YOUR NEXT FAVOURITE MODEL IS WAITING.
              </h2>
              <p className="muted" style={{ marginBottom: 28, fontSize: '0.98rem' }}>
                Browse authentic scale castings, check live stock, or message us directly on
                WhatsApp for quick condition photos before ordering.
              </p>
              <Link to="/shop" className="btn btn-primary btn-lg" id="cta-explore-btn">
                Explore Collection
                <ArrowRight size={17} />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
