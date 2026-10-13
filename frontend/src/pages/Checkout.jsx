import React from 'react';
import {
  CheckCircle,
  MessageCircle,
  ShieldCheck,
  Truck,
  ArrowLeft,
  ArrowRight,
  UserRound,
  Mail,
  MapPin,
  PackageCheck,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { api } from '../services/api';

const formatPrice = (value) =>
  `₹${(Number(value) || 0).toLocaleString('en-IN')}`;

const FREE_SHIPPING_THRESHOLD = 2499;

export default function Checkout() {
  const { totals, user, setCart } = useStore();
  const navigate = useNavigate();
  const [done, setDone] = React.useState(null);
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState('');
  const [phone, setPhone] = React.useState('');
  const [pincode, setPincode] = React.useState('');

  const items = Array.isArray(totals?.items) ? totals.items : [];
  const subtotal = Number(totals?.subtotal) || 0;
  const shipping = Number(totals?.shipping) || 0;
  const total = Number(totals?.total) || 0;
  const remainingForFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);

  if (!user) {
    return (
      <main className="checkout container checkout-state-page">
        <span className="eyebrow">SR ATLIERS / CHECKOUT</span>
        <div className="checkout-state-card">
          <UserRound size={28} aria-hidden="true" />
          <h1>Sign in to continue.</h1>
          <p>Your account helps us keep your order details together.</p>
          <button
            type="button"
            className="btn primary"
            onClick={() => navigate('/login', { state: { from: '/checkout' } })}
          >
            Sign in <ArrowRight size={16} />
          </button>
          <Link to="/shop" className="checkout-secondary-link">Continue shopping</Link>
        </div>
      </main>
    );
  }

  if (!items.length && !done) {
    return (
      <main className="checkout container checkout-state-page">
        <span className="eyebrow">SR ATLIERS / CHECKOUT</span>
        <div className="checkout-state-card">
          <PackageCheck size={28} aria-hidden="true" />
          <h1>Your bag is empty.</h1>
          <p>Add a piece to your bag before continuing to checkout.</p>
          <Link className="btn primary" to="/shop">
            Explore the collection <ArrowRight size={16} />
          </Link>
        </div>
      </main>
    );
  }

  if (done) {
    return (
      <main className="checkout container checkout-state-page">
        <span className="eyebrow">SR ATLIERS / ORDER CONFIRMATION</span>
        <section className="checkout-success-card" aria-live="polite">
          <div className="checkout-success-icon"><CheckCircle size={34} /></div>
          <span className="eyebrow">THANK YOU FOR YOUR ORDER</span>
          <h1>Order created<span>.</span></h1>
          <p>
            Your order has been recorded. Continue in WhatsApp to confirm your
            order and payment with SR Atliers.
          </p>
          <div className="checkout-order-id">
            <span>ORDER REFERENCE</span>
            <strong>{done.id}</strong>
          </div>
          {done.whatsappUrl ? (
            <a
              className="btn primary checkout-whatsapp-button"
              href={done.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              <MessageCircle size={18} /> Open WhatsApp
            </a>
          ) : (
            <p className="form-error">
              Your order was created, but the WhatsApp link was not returned by the server.
              Please contact SR Atliers with your order reference.
            </p>
          )}
          <button type="button" className="btn ghost" onClick={() => navigate('/account')}>
            View account
          </button>
          <Link to="/shop" className="checkout-secondary-link">Continue shopping</Link>
        </section>
      </main>
    );
  }

  const submit = async (event) => {
    event.preventDefault();
    if (busy) return;

    const form = new FormData(event.currentTarget);
    const cleanPhone = String(form.get('phone') || '').replace(/\D/g, '');
    const cleanPincode = String(form.get('pincode') || '').replace(/\D/g, '');

    if (cleanPhone.length !== 10) {
      setError('Enter a valid 10-digit mobile number.');
      return;
    }
    if (cleanPincode.length !== 6) {
      setError('Enter a valid 6-digit PIN code.');
      return;
    }
    if (!items.length) {
      setError('Your bag is empty. Add a product before placing an order.');
      return;
    }

    const payload = {
      name: String(form.get('name') || '').trim(),
      phone: cleanPhone,
      address: String(form.get('address') || '').trim(),
      city: String(form.get('city') || '').trim(),
      pincode: cleanPincode,
      items: items.map((item) => ({
        productId: item.product.id,
        size: item.size,
        quantity: item.qty,
      })),
    };

    if (!payload.name || !payload.address || !payload.city) {
      setError('Complete all required delivery details before placing your order.');
      return;
    }

    setBusy(true);
    setError('');

    try {
      const order = await api('/api/orders', {
        method: 'POST',
        body: JSON.stringify(payload),
      });

      if (!order) throw new Error('The server did not return an order.');
      if (!order.id) throw new Error('The order was created, but no order ID was returned.');

      setCart([]);
      setDone(order);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      console.error('Checkout error:', err);
      setError(
        err?.message || 'Something went wrong while creating your order. Please try again.'
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="checkout container checkout-editorial">
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <Link to="/cart">Your bag</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">Checkout</span>
      </nav>

      <header className="checkout-page-heading">
        <div>
          <span className="eyebrow">THE FINAL STEP</span>
          <h1>Checkout<span>.</span></h1>
          <p>Almost yours. Add your delivery details to place the order.</p>
        </div>
        <Link to="/cart" className="checkout-back-link">
          <ArrowLeft size={15} /> Back to bag
        </Link>
      </header>

      {error && (
        <div className="form-error checkout-error" role="alert" tabIndex={-1}>
          {error}
        </div>
      )}

      <div className="checkout-layout-editorial">
        <form className="checkout-form checkout-form-editorial" onSubmit={submit}>
          <section className="checkout-form-section">
            <div className="checkout-section-heading">
              <span className="checkout-step-number">01</span>
              <div>
                <h2>Contact &amp; delivery</h2>
                <p>Where should we send your order?</p>
              </div>
            </div>

            <div className="checkout-fields">
              <label className="checkout-field checkout-field-full">
                <span>Full name</span>
                <input
                  name="name"
                  type="text"
                  autoComplete="name"
                  defaultValue={user.name || ''}
                  placeholder="Enter your full name"
                  required
                  maxLength={100}
                />
              </label>

              <label className="checkout-field checkout-field-full">
                <span>Email address</span>
                <div className="checkout-input-with-icon">
                  <Mail size={16} aria-hidden="true" />
                  <input
                    name="email"
                    type="email"
                    value={user.email || ''}
                    readOnly
                    aria-label="Account email address"
                  />
                </div>
                <small>Your account email is used for this order.</small>
              </label>

              <label className="checkout-field checkout-field-full">
                <span>Mobile number</span>
                <input
                  name="phone"
                  type="tel"
                  inputMode="numeric"
                  autoComplete="tel"
                  value={phone}
                  onChange={(event) => setPhone(event.target.value.replace(/\D/g, '').slice(0, 10))}
                  placeholder="10-digit mobile number"
                  pattern="[0-9]{10}"
                  title="Enter a 10-digit mobile number"
                  required
                />
              </label>

              <label className="checkout-field checkout-field-full">
                <span>Delivery address</span>
                <textarea
                  name="address"
                  autoComplete="street-address"
                  placeholder="House / flat, street, area, landmark"
                  rows={4}
                  maxLength={500}
                  required
                />
              </label>

              <div className="checkout-field-grid">
                <label className="checkout-field">
                  <span>City</span>
                  <input
                    name="city"
                    type="text"
                    autoComplete="address-level2"
                    placeholder="City"
                    maxLength={100}
                    required
                  />
                </label>

                <label className="checkout-field">
                  <span>PIN code</span>
                  <input
                    name="pincode"
                    type="text"
                    inputMode="numeric"
                    autoComplete="postal-code"
                    value={pincode}
                    onChange={(event) => setPincode(event.target.value.replace(/\D/g, '').slice(0, 6))}
                    placeholder="6-digit PIN"
                    pattern="[0-9]{6}"
                    title="Enter a 6-digit PIN code"
                    required
                  />
                </label>
              </div>
            </div>
          </section>

          <section className="checkout-form-section checkout-payment-section">
            <div className="checkout-section-heading">
              <span className="checkout-step-number">02</span>
              <div>
                <h2>Payment &amp; confirmation</h2>
                <p>Place your order, then confirm the details with us.</p>
              </div>
            </div>

            <div className="checkout-payment-choice">
              <div className="checkout-payment-icon"><MessageCircle size={21} /></div>
              <div>
                <strong>WhatsApp order &amp; payment</strong>
                <p>
                  After your order is created, open WhatsApp to share the order details. SR Atliers will confirm
                  the order and coordinate the agreed payment method with you.
                </p>
              </div>
              <span className="checkout-payment-selected"><CheckCircle size={17} /></span>
            </div>

            <p className="checkout-payment-disclaimer">
              No online payment is collected on this page. Payment is coordinated
              directly with SR Atliers through WhatsApp.
            </p>

            <button className="btn primary full checkout-place-order" disabled={busy} type="submit">
              <MessageCircle size={18} />
              <span>{busy ? 'Creating your order…' : 'Place order on WhatsApp'}</span>
              {!busy && <ArrowRight size={17} />}
            </button>
            <p className="checkout-submit-note">
              By placing your order, you confirm that your delivery details are correct.
            </p>
          </section>
        </form>

        <aside className="summary summary-editorial checkout-summary-editorial">
          <span className="eyebrow">YOUR SELECTION</span>
          <h2>Order summary</h2>

          <div className="checkout-mini-items">
            {items.map((item) => {
              const product = item.product || {};
              const image = Array.isArray(product.images) ? product.images[0] : '';
              return (
                <div className="checkout-mini-item" key={item.key}>
                  <Link
                    to={`/product/${product.slug}`}
                    className="checkout-mini-image"
                    aria-label={`View ${product.name || 'product'}`}
                  >
                    {image ? <img src={image} alt={product.name || ''} loading="lazy" /> : null}
                    <span>{item.qty}</span>
                  </Link>
                  <div className="checkout-mini-copy">
                    <strong>{product.name || 'Selected piece'}</strong>
                    {item.size && <small>Size: {item.size}</small>}
                    <small>Qty: {item.qty}</small>
                  </div>
                  <b>{formatPrice((Number(product.price) || 0) * (Number(item.qty) || 0))}</b>
                </div>
              );
            })}
          </div>

          <div className="checkout-summary-lines">
            <div><span>Subtotal</span><b>{formatPrice(subtotal)}</b></div>
            <div><span>Delivery</span><b>{shipping > 0 ? formatPrice(shipping) : 'FREE'}</b></div>
          </div>

          <div className="checkout-shipping-note">
            <Truck size={15} aria-hidden="true" />
            <span>
              {remainingForFreeShipping === 0
                ? 'Complimentary delivery applied.'
                : `Free delivery on orders above ₹2,499. Add ${formatPrice(remainingForFreeShipping)} more to qualify.`}
            </span>
          </div>

          <div className="checkout-total-row">
            <span>Total</span>
            <strong>{formatPrice(total)}</strong>
          </div>
          <p className="checkout-tax-note">Taxes and delivery options are confirmed at checkout.</p>

          <div className="checkout-trust-list">
            <div><MapPin size={16} /><span>Delivery details confirmed with your order</span></div>
            <div><ShieldCheck size={16} /><span>Your order is handled securely</span></div>
          </div>
        </aside>
      </div>
    </main>
  );
}
