import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ChevronRight,
  Minus,
  Plus,
  ShoppingBag,
  Zap,
  MessageCircle,
  Truck,
  Package,
  ShieldCheck,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { useCart } from '../context/CartContext';
import ProductCard from '../components/ProductCard';
import PageMeta from '../components/PageMeta';
import { buildWhatsAppUrl, formatINR } from '../lib/format';

function renderInlineBold(text) {
  const parts = String(text || '').split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, i) =>
    part.startsWith('**') && part.endsWith('**') ? (
      <strong key={i} style={{ color: 'var(--ink-primary)', fontWeight: 600 }}>
        {part.slice(2, -2)}
      </strong>
    ) : (
      part
    )
  );
}

function renderFormattedDescription(raw) {
  const text = String(raw || '').trim();
  if (!text) return null;
  const lines = text.split(/\r?\n/);
  const blocks = [];
  let bullets = [];

  function flushBullets(key) {
    if (!bullets.length) return;
    blocks.push(
      <ul
        key={`ul-${key}`}
        style={{
          margin: '8px 0 14px 18px',
          display: 'flex',
          flexDirection: 'column',
          gap: 6,
          color: '#c9c4b9',
          fontSize: '0.94rem',
          lineHeight: 1.6,
        }}
      >
        {bullets.map((b, idx) => (
          <li key={idx}>{renderInlineBold(b)}</li>
        ))}
      </ul>
    );
    bullets = [];
  }

  lines.forEach((line, idx) => {
    const trimmed = line.trim();
    if (!trimmed) {
      flushBullets(idx);
      return;
    }
    if (/^[-•*]\s+/.test(trimmed)) {
      bullets.push(trimmed.replace(/^[-•*]\s+/, ''));
    } else {
      flushBullets(idx);
      blocks.push(
        <p key={`p-${idx}`} style={{ color: '#c9c4b9', marginBottom: 10, lineHeight: 1.68, fontSize: '0.95rem' }}>
          {renderInlineBold(trimmed)}
        </p>
      );
    }
  });
  flushBullets('end');

  return <div style={{ marginTop: 20 }}>{blocks}</div>;
}

export default function ProductDetailPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { products, categories, settings, loading } = useStore();
  const { addItem } = useCart();

  const product = useMemo(
    () => products.find((p) => p.slug === slug || p.id === slug),
    [products, slug]
  );

  const [imgIndex, setImgIndex] = useState(0);
  const [qty, setQty] = useState(1);

  useEffect(() => {
    if (!product) return;
    const liveStock = Number(product.stock || 0);
    if (liveStock > 0 && qty > liveStock) {
      setQty(liveStock);
    }
  }, [product, qty]);

  if (loading) {
    return (
      <div className="container section">
        <div className="panel">Loading model details...</div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="container section">
        <div className="panel stack-md" style={{ textAlign: 'center', padding: 64 }}>
          <h1 className="section-title">Model Not Found</h1>
          <p className="muted">This listing may have been removed or renamed.</p>
          <div>
            <Link to="/shop" className="btn btn-primary">
              Back to Catalogue
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const images =
    Array.isArray(product.images) && product.images.length
      ? product.images
      : ['/images/cat-hypercar.jpg'];
  const activeImg = images[imgIndex] || images[0];
  const stock = Number(product.stock || 0);
  const isOut = stock <= 0;
  const hasDiscount = Number(product.mrpInr || 0) > Number(product.priceInr || 0);
  const categoryObj = categories.find((c) => c.slug === product.category);

  const waMessage = `Hi ${settings.brandName}, I'm interested in:\n• Model: ${product.name}\n• Brand: ${product.brand}\n• Price: ${formatINR(product.priceInr)}\n• Quantity: ${qty}\n• Total: ${formatINR(Number(product.priceInr) * qty)}\n\nPlease share availability & payment details.`;
  const waUrl = buildWhatsAppUrl(settings.whatsappNumber, waMessage);

  const related = products
    .filter((p) => p.id !== product.id && (p.category === product.category || p.brand === product.brand))
    .slice(0, 4);

  function handleBuyNow() {
    if (addItem(product, qty)) {
      navigate('/checkout');
    }
  }

  return (
    <>
      <PageMeta title={product.name} description={product.description?.slice(0, 155)} />

      <div className="container" style={{ paddingTop: 28 }}>
        <nav
          aria-label="Breadcrumb"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            fontSize: '0.8rem',
            color: 'var(--ink-muted)',
            flexWrap: 'wrap',
          }}
        >
          <Link to="/">Home</Link>
          <ChevronRight size={13} />
          <Link to="/shop">Shop</Link>
          {categoryObj && (
            <>
              <ChevronRight size={13} />
              <Link to={`/shop?category=${categoryObj.slug}`}>{categoryObj.name}</Link>
            </>
          )}
          <ChevronRight size={13} />
          <span style={{ color: 'var(--ink-secondary)' }}>{product.name}</span>
        </nav>

        <div className="pdp-grid">
          <div>
            <div className="pdp-main-img">
              <img src={activeImg} alt={product.name} />
            </div>
            {images.length > 1 && (
              <div className="pdp-thumbs">
                {images.map((src, i) => (
                  <button
                    type="button"
                    key={`${src}-${i}`}
                    className={`pdp-thumb ${i === imgIndex ? 'active' : ''}`}
                    onClick={() => setImgIndex(i)}
                    aria-label={`View image ${i + 1}`}
                  >
                    <img src={src} alt={`${product.name} view ${i + 1}`} />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="pdp-info-panel">
            <div className="row-gap">
              <span className="product-brand" style={{ marginBottom: 0 }}>
                {product.brand}
              </span>
              <span className="tag">{product.scale || '1:64'}</span>
              {product.isSample && <span className="tag">Sample Listing</span>}
            </div>

            <h1 className="pdp-title">{product.name}</h1>

            <div className="row-gap" style={{ marginTop: 18 }}>
              <span
                className="mono"
                style={{ fontSize: '1.85rem', fontWeight: 700, color: 'var(--ink-primary)' }}
              >
                {formatINR(product.priceInr)}
              </span>
              {hasDiscount && (
                <span className="price-mrp" style={{ fontSize: '1rem' }}>
                  {formatINR(product.mrpInr)}
                </span>
              )}
              <span
                className={`stock-dot ${isOut ? 'out' : stock <= 3 ? 'low' : ''}`}
                style={{ marginLeft: 'auto', fontSize: '0.86rem' }}
              >
                {isOut ? 'Out of Stock' : stock <= 3 ? `Only ${stock} left` : `${stock} in stock`}
              </span>
            </div>
            <p className="muted" style={{ fontSize: '0.78rem', marginTop: 4 }}>
              Inclusive of all taxes. Shipping calculated at checkout.
            </p>

            {renderFormattedDescription(product.description)}

            {!isOut && (
              <div style={{ marginTop: 26 }}>
                <span className="filter-title" style={{ marginBottom: 8 }}>
                  Quantity
                </span>
                <div className="qty-control">
                  <button
                    type="button"
                    className="qty-btn"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                  >
                    <Minus size={15} />
                  </button>
                  <span className="qty-val">{qty}</span>
                  <button
                    type="button"
                    className="qty-btn"
                    onClick={() => setQty((q) => Math.min(stock, q + 1))}
                    aria-label="Increase quantity"
                  >
                    <Plus size={15} />
                  </button>
                </div>
              </div>
            )}

            <div className="stack-sm" style={{ marginTop: 24 }}>
              <div className="form-grid-2">
                <button
                  type="button"
                  className="btn btn-primary btn-lg"
                  disabled={isOut}
                  onClick={() => addItem(product, qty)}
                  id="pdp-add-to-cart"
                >
                  <ShoppingBag size={17} />
                  {isOut ? 'Out of Stock' : 'Add to Cart'}
                </button>
                <button
                  type="button"
                  className="btn btn-blue btn-lg"
                  disabled={isOut}
                  onClick={handleBuyNow}
                  id="pdp-buy-now"
                >
                  <Zap size={17} />
                  Buy Now
                </button>
              </div>

              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-whatsapp btn-lg btn-full"
                id="pdp-whatsapp-order"
              >
                <MessageCircle size={18} />
                {isOut ? 'Enquire Restock on WhatsApp' : 'Order / Enquire on WhatsApp'}
              </a>
            </div>

            <div
              className="stack-sm"
              style={{
                marginTop: 26,
                padding: 18,
                background: 'var(--bg-charcoal)',
                border: '1px solid var(--border-subtle)',
                borderRadius: 'var(--radius-md)',
                fontSize: '0.86rem',
                color: 'var(--ink-secondary)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
                <Truck size={16} color="var(--accent-orange)" style={{ flexShrink: 0, marginTop: 2 }} />
                <span>
                  Flat {formatINR(settings.shippingFlatFee)} shipping across India. Free above{' '}
                  <strong style={{ color: 'var(--ink-primary)' }}>
                    {formatINR(settings.freeShippingThreshold)}
                  </strong>
                  .
                </span>
              </div>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
                <Package size={16} color="var(--accent-blue)" style={{ flexShrink: 0, marginTop: 2 }} />
                <span>Bubble-wrapped in rigid corrugated boxes for card/box protection.</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
                <ShieldCheck size={16} color="#22C55E" style={{ flexShrink: 0, marginTop: 2 }} />
                <span>SKU: <span className="mono">{product.sku || product.id}</span></span>
              </div>
            </div>

            {product.specs && Object.keys(product.specs).length > 0 && (
              <div className="specs-table">
                {Object.entries(product.specs).map(([k, v]) => (
                  <div key={k} className="specs-row">
                    <span className="specs-key">{k}</span>
                    <span className="specs-val">{String(v)}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {related.length > 0 && (
          <section className="section-sm" style={{ borderTop: '1px solid var(--border-subtle)' }}>
            <div className="section-header">
              <div>
                <span className="eyebrow blue">More Like This</span>
                <h2 className="section-title">From the Same Shelf</h2>
              </div>
              <Link to="/shop" className="btn btn-outline btn-sm">
                View Catalogue
              </Link>
            </div>
            <div className="products-grid">
              {related.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        )}
      </div>
    </>
  );
}
