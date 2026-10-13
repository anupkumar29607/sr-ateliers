import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Heart, ShoppingBag, Star, Check, ArrowRight, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useStore } from '../context/StoreContext';

function CartToast({ notice, onDismiss }) {
  const timer = useRef(null);

  useEffect(() => {
    if (!notice) return undefined;
    timer.current = window.setTimeout(onDismiss, 4500);
    return () => {
      if (timer.current) window.clearTimeout(timer.current);
    };
  }, [notice, onDismiss]);

  if (!notice || typeof document === 'undefined') return null;

  // Render directly under <body> so card/grid/animation containers cannot clip the toast.
  return createPortal(
    <div className={`sr-atliers-toast sr-atliers-toast--${notice.type}`} role="status" aria-live="polite">
      <span className="sr-atliers-toast__icon">
        {notice.type === 'success' ? <Check size={18} /> : <ShoppingBag size={18} />}
      </span>
      <span className="sr-atliers-toast__copy">
        <strong>{notice.type === 'success' ? 'Added to your bag' : notice.type === 'info' ? 'Choose your size' : 'Cart update'}</strong>
        <span>{notice.message}</span>
      </span>
      {notice.type === 'success' && (
        <Link to="/cart" className="sr-atliers-toast__link" onClick={onDismiss}>
          View bag <ArrowRight size={14} />
        </Link>
      )}
      <button type="button" className="sr-atliers-toast__close" onClick={onDismiss} aria-label="Dismiss notification">
        <X size={17} />
      </button>
      <style>{`
        .sr-atliers-toast {
          position: fixed !important;
          inset: auto 20px 20px auto !important;
          z-index: 2147483647 !important;
          display: flex !important;
          align-items: center;
          gap: 12px;
          box-sizing: border-box;
          width: min(440px, calc(100vw - 24px));
          margin: 0 !important;
          padding: 16px;
          color: #25241f !important;
          background: #fbf9f4 !important;
          border: 1px solid #d8d1c4 !important;
          border-radius: 2px;
          box-shadow: 0 12px 40px rgba(0,0,0,.25) !important;
          font-family: Arial, sans-serif;
          text-align: left;
          opacity: 1 !important;
          visibility: visible !important;
          transform: none;
          animation: sr-atliers-toast-in .2s ease-out;
        }
        .sr-atliers-toast__icon {
          display: grid;
          place-items: center;
          flex: 0 0 34px;
          width: 34px;
          height: 34px;
          color: #fbf9f4;
          background: #282720;
          border-radius: 50%;
        }
        .sr-atliers-toast__copy {
          display: flex;
          flex: 1 1 auto;
          min-width: 0;
          flex-direction: column;
          gap: 4px;
        }
        .sr-atliers-toast__copy strong {
          color: #25241f;
          font-size: 13px;
          font-weight: 700;
          line-height: 1.35;
        }
        .sr-atliers-toast__copy span {
          color: #625d53;
          font-size: 12px;
          line-height: 1.45;
          overflow-wrap: anywhere;
        }
        .sr-atliers-toast__link {
          display: inline-flex;
          flex: 0 0 auto;
          align-items: center;
          gap: 5px;
          color: #25241f !important;
          font-size: 11px;
          font-weight: 700;
          white-space: nowrap;
          text-decoration: none;
        }
        .sr-atliers-toast__close {
          display: grid;
          flex: 0 0 24px;
          place-items: center;
          width: 24px;
          height: 24px;
          padding: 0;
          color: #625d53;
          background: transparent;
          border: 0;
          cursor: pointer;
        }
        .sr-atliers-toast--info .sr-atliers-toast__icon { background: #71664f; }
        .sr-atliers-toast--error .sr-atliers-toast__icon { background: #9f352d; }
        @keyframes sr-atliers-toast-in {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @media (max-width: 520px) {
          .sr-atliers-toast {
            inset: auto 12px 12px 12px !important;
            width: auto;
            gap: 9px;
            padding: 13px 12px;
          }
          .sr-atliers-toast__link { font-size: 10px; }
        }
        @media (prefers-reduced-motion: reduce) {
          .sr-atliers-toast { animation: none; }
        }
      `}</style>
    </div>,
    document.body
  );
}

export default function ProductCard({ product }) {
  const { wishlist, toggleWishlist, addToCart } = useStore();
  const [notice, setNotice] = useState(null);

  const dismissNotice = React.useCallback(() => setNotice(null), []);

  if (!product) return null;

  const productUrl = `/product/${product.slug}`;
  const image = Array.isArray(product.images) ? product.images[0] : '';
  const liked = wishlist.includes(String(product.id));
  const price = Number(product.price) || 0;
  const compareAtPrice = Number(product.compareAtPrice) || 0;
  const hasDiscount = compareAtPrice > price;
  const discount = hasDiscount
    ? Math.round((1 - price / compareAtPrice) * 100)
    : 0;
  const sizes = Array.isArray(product.sizes) ? product.sizes : [];
  const stock = Number(product.stock);
  const isOutOfStock = Number.isFinite(stock) && stock <= 0;
  const lowStock = Number.isFinite(stock) && stock > 0 && stock < 5;

  const handleQuickAdd = () => {
    if (isOutOfStock) {
      setNotice({ type: 'error', message: 'This item is currently sold out.' });
      return;
    }

    if (sizes.length > 1) {
      setNotice({ type: 'info', message: 'Select your preferred size on the product page.' });
      return;
    }

    const chosenSize = sizes[0] || 'M';
    addToCart(product, chosenSize, 1);
    setNotice({
      type: 'success',
      message: `${product.name} · Size ${chosenSize} added successfully.`,
    });
  };

  return (
    <>
      <article className="product-card product-card-editorial">
        <div className="product-image product-card-image">
          <Link to={productUrl} className="product-image-link" aria-label={`View ${product.name}`}>
            {image ? (
              <img src={image} alt={product.name} loading="lazy" />
            ) : (
              <div className="product-image-placeholder" role="img" aria-label="Product image unavailable">
                SR ATLIERS
              </div>
            )}
          </Link>

          <button
            type="button"
            className={`wish ${liked ? 'liked' : ''}`}
            onClick={() => toggleWishlist(product.id)}
            aria-label={liked ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`}
            aria-pressed={liked}
          >
            <Heart size={19} fill={liked ? 'currentColor' : 'none'} />
          </button>

          {lowStock && <span className="stock-pill">Only {stock} left</span>}
          {isOutOfStock && <span className="stock-pill">Sold out</span>}
          {hasDiscount && !isOutOfStock && <span className="product-discount-badge">{discount}% OFF</span>}
        </div>

        <div className="product-info product-card-info">
          <div className="product-meta">
            <span>{product.category || 'Collection'}</span>
            <span className="rating" aria-label="Rated 4.8 out of 5">
              <Star size={13} fill="currentColor" />
              <span>4.8</span>
            </span>
          </div>

          <Link to={productUrl} className="product-card-title-link">
            <h3>{product.name}</h3>
          </Link>

          {product.description && <p className="product-card-description">{product.description}</p>}

          <div className="price-row">
            <strong>₹{price.toLocaleString('en-IN')}</strong>
            {hasDiscount && (
              <>
                <del>₹{compareAtPrice.toLocaleString('en-IN')}</del>
                <span className="offer">{discount}% OFF</span>
              </>
            )}
          </div>

          <button
            type="button"
            className="add-btn product-quick-add"
            onClick={handleQuickAdd}
            disabled={isOutOfStock}
          >
            <ShoppingBag size={16} />
            <span>{isOutOfStock ? 'Sold out' : sizes.length > 1 ? 'Choose size' : 'Quick add'}</span>
          </button>
        </div>
      </article>

      <CartToast notice={notice} onDismiss={dismissNotice} />
    </>
  );
}
