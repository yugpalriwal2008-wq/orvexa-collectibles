import React from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { formatINR } from '../lib/format';

export default function ProductCard({ product }) {
  const { addItem } = useCart();
  const stock = Number(product.stock || 0);
  const isOut = stock <= 0;
  const isLow = stock > 0 && stock <= 3;
  const hasDiscount = Number(product.mrpInr || 0) > Number(product.priceInr || 0);

  return (
    <article className="product-card" id={`product-${product.slug}`}>
      <Link to={`/product/${product.slug}`} className="product-media" aria-label={product.name}>
        <img
          src={product.images?.[0] || '/images/cat-hypercar.jpg'}
          alt={product.name}
          loading="lazy"
        />
      </Link>

      <div className="product-body">
        <div className="row-between" style={{ gap: 6, marginBottom: 6, flexWrap: 'wrap' }}>
          <span className="product-brand" style={{ marginBottom: 0 }}>
            {product.brand} · {product.scale || '1:64'}
          </span>
          <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
            {isOut ? (
              <span className="tag tag-oos">Out of Stock</span>
            ) : (
              <>
                {product.isNewArrival && <span className="tag tag-new">New</span>}
                {product.isBestSeller && <span className="tag tag-hot">Popular</span>}
              </>
            )}
            {product.isSample && <span className="tag">Sample</span>}
          </div>
        </div>

        <Link to={`/product/${product.slug}`}>
          <h3 className="product-name">{product.name}</h3>
        </Link>

        <div className="product-price-row">
          <div className="price-group">
            <span className="price-current">{formatINR(product.priceInr)}</span>
            {hasDiscount && <span className="price-mrp">{formatINR(product.mrpInr)}</span>}
          </div>
          <span className={`stock-dot ${isOut ? 'out' : isLow ? 'low' : ''}`}>
            {isOut ? 'Sold out' : isLow ? `Only ${stock} left` : 'In stock'}
          </span>
        </div>

        <button
          type="button"
          className={`btn ${isOut ? 'btn-outline' : 'btn-primary'} btn-sm btn-full`}
          disabled={isOut}
          onClick={() => addItem(product, 1)}
          id={`add-cart-${product.slug}`}
        >
          <ShoppingBag size={15} />
          {isOut ? 'Out of Stock' : 'Add to Cart'}
        </button>
      </div>
    </article>
  );
}
