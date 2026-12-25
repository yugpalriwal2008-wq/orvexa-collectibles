import React from 'react';
import { Link } from 'react-router-dom';
import { Minus, Plus, Trash2, ArrowRight, MessageCircle, ShoppingBag } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useStore } from '../context/StoreContext';
import PageMeta from '../components/PageMeta';
import { buildWhatsAppUrl, formatINR } from '../lib/format';

export default function CartPage() {
  const { items, updateQuantity, removeItem, summary } = useCart();
  const { settings } = useStore();

  const waCartLines = items
    .map(
      (i) =>
        `• ${i.name} × ${i.quantity} = ${formatINR(i.priceInr * i.quantity)}`
    )
    .join('\n');
  const waCartUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    `Hi ${settings.brandName}, I'd like to order these models:\n${waCartLines}\n\nSubtotal: ${formatINR(summary.subtotal)}\nShipping: ${summary.shippingFee === 0 ? 'FREE' : formatINR(summary.shippingFee)}\nEstimated Total: ${formatINR(summary.total)}`
  );

  return (
    <>
      <PageMeta title="Shopping Cart" description="Review your selected die-cast models and proceed to checkout." />

      <div className="shop-header">
        <div className="container">
          <span className="eyebrow">Your Garage</span>
          <h1 className="section-title">Shopping Cart</h1>
          <p className="section-subtitle">
            {summary.count} item{summary.count === 1 ? '' : 's'} selected
          </p>
        </div>
      </div>

      <div className="container">
        {items.length === 0 ? (
          <div className="section">
            <div className="panel stack-md" style={{ textAlign: 'center', padding: 64 }}>
              <ShoppingBag size={42} color="var(--ink-muted)" style={{ margin: '0 auto' }} />
              <h2 style={{ fontFamily: 'var(--font-display)' }}>Your cart is empty</h2>
              <p className="muted">Explore our curated lineup of 1:64, 1:43, and 1:24 die-cast models.</p>
              <div>
                <Link to="/shop" className="btn btn-primary">
                  Shop Collection
                </Link>
              </div>
            </div>
          </div>
        ) : (
          <div className="cart-layout">
            <div className="panel">
              {summary.freeShippingGap > 0 ? (
                <div className="alert alert-info" style={{ marginBottom: 16 }}>
                  Add <strong>{formatINR(summary.freeShippingGap)}</strong> more to unlock{' '}
                  <strong>free shipping across India</strong>.
                </div>
              ) : (
                <div className="alert alert-success" style={{ marginBottom: 16 }}>
                  Your order qualifies for <strong>free protective-box shipping</strong> across India.
                </div>
              )}

              {items.map((item) => (
                <div key={item.productId} className="cart-item">
                  <Link to={`/product/${item.slug}`}>
                    <img src={item.image} alt={item.name} />
                  </Link>
                  <div>
                    <span className="product-brand">{item.brand} · {item.scale}</span>
                    <Link to={`/product/${item.slug}`}>
                      <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1rem', fontWeight: 600 }}>
                        {item.name}
                      </h3>
                    </Link>
                    <p className="mono muted" style={{ fontSize: '0.84rem', marginTop: 4 }}>
                      {formatINR(item.priceInr)} each
                    </p>
                  </div>

                  <div className="cart-item-actions stack-sm" style={{ alignItems: 'flex-end' }}>
                    <span className="mono" style={{ fontWeight: 600 }}>
                      {formatINR(item.priceInr * item.quantity)}
                    </span>
                    <div className="row-gap">
                      <div className="qty-control">
                        <button
                          type="button"
                          className="qty-btn"
                          style={{ width: 32, height: 32 }}
                          onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                          aria-label="Decrease quantity"
                        >
                          <Minus size={13} />
                        </button>
                        <span className="qty-val" style={{ minWidth: 28 }}>
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          className="qty-btn"
                          style={{ width: 32, height: 32 }}
                          onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                          aria-label="Increase quantity"
                        >
                          <Plus size={13} />
                        </button>
                      </div>
                      <button
                        type="button"
                        className="icon-btn"
                        style={{ width: 34, height: 34 }}
                        onClick={() => removeItem(item.productId)}
                        aria-label={`Remove ${item.name}`}
                      >
                        <Trash2 size={14} color="#f87171" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="panel stack-md" style={{ position: 'sticky', top: 'calc(var(--nav-height) + 20px)' }}>
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.2rem' }}>Order Summary</h2>
              <div>
                <div className="summary-row">
                  <span>Subtotal</span>
                  <span className="mono">{formatINR(summary.subtotal)}</span>
                </div>
                <div className="summary-row">
                  <span>Shipping (India)</span>
                  <span className="mono">
                    {summary.shippingFee === 0 ? 'FREE' : formatINR(summary.shippingFee)}
                  </span>
                </div>
                <div className="summary-row total">
                  <span>Estimated Total</span>
                  <span className="mono">{formatINR(summary.total)}</span>
                </div>
              </div>

              <Link to="/checkout" className="btn btn-primary btn-lg btn-full" id="cart-checkout-btn">
                Proceed to Checkout
                <ArrowRight size={16} />
              </Link>
              <a
                href={waCartUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-whatsapp btn-full"
              >
                <MessageCircle size={16} />
                Order via WhatsApp
              </a>
              <Link to="/shop" className="btn btn-ghost btn-sm btn-full">
                Continue Shopping
              </Link>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
