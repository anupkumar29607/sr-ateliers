import React from 'react';
import {
  Minus,
  Plus,
  Trash2,
  ArrowRight,
  ShieldCheck,
  ShoppingBag,
  Truck,
  ArrowLeft,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useStore } from '../context/StoreContext';

const formatPrice = (value) =>
  `₹${(Number(value) || 0).toLocaleString('en-IN')}`;

export default function Cart() {
  const { totals, updateQty, remove } = useStore();
  const navigate = useNavigate();
  const items = Array.isArray(totals?.items) ? totals.items : [];
  const subtotal = Number(totals?.subtotal) || 0;
  const shipping = Number(totals?.shipping) || 0;
  const total = Number(totals?.total) || 0;

  return (
    <main className="cart-page container cart-page-editorial">
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <Link to="/">Home</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">Your bag</span>
      </nav>

      <header className="cart-page-heading">
        <div>
          <span className="eyebrow">YOUR SELECTION</span>
          <h1>Your bag<span className="cart-heading-period">.</span></h1>
          <p>
            {items.length} {items.length === 1 ? 'piece' : 'pieces'} in your bag
          </p>
        </div>
        <Link to="/shop" className="cart-continue-link">
          <ArrowLeft size={15} /> Continue shopping
        </Link>
      </header>

      {items.length === 0 ? (
        <section className="empty cart-empty-editorial">
          <div className="cart-empty-icon"><ShoppingBag size={27} /></div>
          <span className="eyebrow">NOTHING HERE — YET</span>
          <h2>Your bag is waiting.</h2>
          <p>Explore the collection and find a piece that feels like you.</p>
          <Link className="btn primary" to="/shop">
            Explore the collection <ArrowRight size={16} />
          </Link>
        </section>
      ) : (
        <div className="cart-layout cart-layout-editorial">
          <section className="cart-list cart-list-editorial" aria-label="Cart items">
            <div className="cart-list-topline">
              <span>ITEM</span>
              <span>SUBTOTAL</span>
            </div>

            {items.map((item) => {
              const product = item.product || {};
              const productImage = Array.isArray(product.images)
                ? product.images[0]
                : '';
              const unitPrice = Number(product.price) || 0;
              const lineTotal = unitPrice * (Number(item.qty) || 0);
              const quantity = Number(item.qty) || 1;

              return (
                <article className="cart-row cart-row-editorial" key={item.key}>
                  <Link
                    className="cart-item-image"
                    to={`/product/${product.slug}`}
                    aria-label={`View ${product.name || 'product'}`}
                  >
                    {productImage ? (
                      <img src={productImage} alt={product.name || ''} loading="lazy" />
                    ) : (
                      <span className="cart-image-placeholder">SR ATLIERS</span>
                    )}
                  </Link>

                  <div className="cart-info cart-info-editorial">
                    <div className="cart-item-top">
                      <div>
                        <span className="cart-item-category">
                          {[product.category, product.subcategory].filter(Boolean).join(' · ')}
                        </span>
                        <Link to={`/product/${product.slug}`} className="cart-item-title">
                          <h2>{product.name || 'Selected piece'}</h2>
                        </Link>
                      </div>
                      <strong className="cart-mobile-line-total">{formatPrice(lineTotal)}</strong>
                    </div>

                    {item.size && (
                      <span className="cart-item-size">Size: {item.size}</span>
                    )}

                    <span className="cart-item-unit-price">{formatPrice(unitPrice)} each</span>

                    <div className="cart-controls cart-controls-editorial">
                      <div className="qty cart-qty-editorial" aria-label={`Quantity: ${quantity}`}>
                        <button
                          type="button"
                          onClick={() => updateQty(item.key, quantity - 1)}
                          disabled={quantity <= 1}
                          aria-label={`Decrease quantity of ${product.name || 'item'}`}
                        >
                          <Minus size={14} />
                        </button>
                        <span aria-live="polite">{quantity}</span>
                        <button
                          type="button"
                          onClick={() => updateQty(item.key, quantity + 1)}
                          aria-label={`Increase quantity of ${product.name || 'item'}`}
                        >
                          <Plus size={14} />
                        </button>
                      </div>

                      <button
                        type="button"
                        className="remove cart-remove-editorial"
                        onClick={() => remove(item.key)}
                        aria-label={`Remove ${product.name || 'item'} from bag`}
                      >
                        <Trash2 size={15} />
                        <span>Remove</span>
                      </button>
                    </div>
                  </div>

                  <strong className="line-total cart-desktop-line-total">
                    {formatPrice(lineTotal)}
                  </strong>
                </article>
              );
            })}

            <div className="cart-list-footer">
              <Truck size={17} />
              <span>
                {subtotal >= 2499
                  ? 'Your order qualifies for free delivery.'
                  : `Add ${formatPrice(2499 - subtotal)} more for free delivery.`}
              </span>
            </div>
          </section>

          <aside className="summary summary-editorial">
            <span className="eyebrow">THE TOTAL</span>
            <h2>Order summary</h2>

            <div className="summary-row">
              <span>Subtotal</span>
              <b>{formatPrice(subtotal)}</b>
            </div>
            <div className="summary-row">
              <span>Delivery</span>
              <b>{shipping > 0 ? formatPrice(shipping) : 'FREE'}</b>
            </div>

            <p className="summary-shipping-note">
              {subtotal >= 2499
                ? 'Complimentary delivery applied.'
                : 'Free delivery on orders above ₹2,499.'}
            </p>

            <div className="summary-total summary-row">
              <span>Total</span>
              <b>{formatPrice(total)}</b>
            </div>
            <p className="summary-tax-note">Taxes and delivery options are confirmed at checkout.</p>

            <button
              type="button"
              className="btn primary full cart-checkout-button"
              onClick={() => navigate('/checkout')}
            >
              <span>Proceed to checkout</span>
              <ArrowRight size={17} />
            </button>

            <p className="secure summary-secure">
              <ShieldCheck size={16} />
              <span>Secure checkout</span>
            </p>

            <div className="summary-assurance">
              <div><Truck size={16} /><span>Delivery options at checkout</span></div>
              <div><ShieldCheck size={16} /><span>Secure order processing</span></div>
            </div>
          </aside>
        </div>
      )}
    </main>
  );
}
