import React from 'react';
import { useEffect, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Box,
  Heart,
  LogOut,
  Package,
  ShieldCheck,
  UserRound,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { api } from '../services/api';

const formatPrice = (value) =>
  `₹${(Number(value) || 0).toLocaleString('en-IN')}`;

const formatDate = (value) => {
  if (!value) return 'Date unavailable';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Date unavailable';
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);
};

export default function Account() {
  const { user, logout, wishlist } = useStore();
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    if (!user) {
      navigate('/login', { replace: true });
      return () => {
        active = false;
      };
    }

    setLoading(true);
    setError('');

    api('/api/orders')
      .then((result) => {
        if (active) {
          setOrders(Array.isArray(result) ? result : []);
        }
      })
      .catch((requestError) => {
        if (active) {
          setError(requestError?.message || 'We could not load your orders. Please try again.');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [user, navigate]);

  if (!user) return null;

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <main className="account container account-editorial">
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <Link to="/">Home</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">My account</span>
      </nav>

      <header className="account-page-heading">
        <div>
          <span className="eyebrow">MY SR ATLIERS</span>
          <h1>Your space<span>.</span></h1>
          <p>Orders, account details, and the pieces you've saved.</p>
        </div>
        <button type="button" className="account-signout" onClick={handleLogout}>
          <LogOut size={15} /> Sign out
        </button>
      </header>

      <section className="account-welcome">
        <div className="account-avatar"><UserRound size={22} /></div>
        <div className="account-welcome-copy">
          <span className="eyebrow">WELCOME BACK</span>
          <h2>{user.name || 'SR Atliers customer'}</h2>
          <p>{user.email}</p>
        </div>
        <ShieldCheck className="account-welcome-shield" size={22} />
      </section>

      <div className="account-grid account-grid-editorial">
        <section className="account-card account-profile-card">
          <div className="account-card-heading">
            <span className="account-card-icon"><UserRound size={18} /></span>
            <div>
              <span className="eyebrow">YOUR DETAILS</span>
              <h2>Profile</h2>
            </div>
          </div>
          <dl className="account-profile-details">
            <div>
              <dt>Full name</dt>
              <dd>{user.name || 'Not provided'}</dd>
            </div>
            <div>
              <dt>Email address</dt>
              <dd className="account-email">{user.email || 'Not provided'}</dd>
            </div>
          </dl>
          <button type="button" className="btn ghost account-signout-secondary" onClick={handleLogout}>
            <LogOut size={15} /> Sign out
          </button>
        </section>

        <section className="account-card account-orders-card">
          <div className="account-card-heading">
            <span className="account-card-icon"><Package size={18} /></span>
            <div>
              <span className="eyebrow">YOUR PURCHASES</span>
              <h2>Order history</h2>
            </div>
            <span className="account-count">{orders.length}</span>
          </div>

          {loading ? (
            <div className="account-loading">
              <span className="account-loading-dot" />
              <p>Loading your orders…</p>
            </div>
          ) : error ? (
            <div className="account-message account-message-error" role="alert">
              <p>{error}</p>
              <button
                type="button"
                className="account-retry"
                onClick={() => {
                  setLoading(true);
                  setError('');
                  api('/api/orders')
                    .then((result) => setOrders(Array.isArray(result) ? result : []))
                    .catch((requestError) => setError(requestError?.message || 'Unable to load orders.'))
                    .finally(() => setLoading(false));
                }}
              >
                Try again <ArrowRight size={14} />
              </button>
            </div>
          ) : orders.length ? (
            <div className="account-orders-list">
              {orders.map((order) => (
                <article key={order.id} className="account-order-row">
                  <div className="account-order-main">
                    <span className="account-order-label">ORDER REFERENCE</span>
                    <strong className="account-order-id">{order.id}</strong>
                    <span className="account-order-date">{formatDate(order.createdAt || order.created_at)}</span>
                  </div>
                  <div className="account-order-side">
                    <span className={`account-order-status status-${String(order.status || 'pending').toLowerCase().replace(/[^a-z0-9]+/g, '-')}`}>
                      {order.status || 'Pending'}
                    </span>
                    <strong>{formatPrice(order.total)}</strong>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="account-empty-orders">
              <div className="account-empty-icon"><Box size={22} /></div>
              <h3>Your story starts here.</h3>
              <p>
                {error
                  ? 'Your order history is temporarily unavailable.'
                  : 'Your orders will appear here once you place your first order.'}
              </p>
              <Link to="/shop" className="account-shop-link">
                Explore the collection <ArrowUpRight size={15} />
              </Link>
            </div>
          )}
        </section>

        <section className="account-card account-wishlist-card">
          <div className="account-card-heading">
            <span className="account-card-icon"><Heart size={18} /></span>
            <div>
              <span className="eyebrow">YOUR EDIT</span>
              <h2>Saved items</h2>
            </div>
            <span className="account-count">{Array.isArray(wishlist) ? wishlist.length : 0}</span>
          </div>
          <p className="account-wishlist-description">
            Keep your favourite pieces close. Your saved items are stored on this device.
          </p>
          <Link to="/wishlist" className="account-wishlist-link">
            View wishlist <ArrowRight size={15} />
          </Link>
        </section>
      </div>

      <footer className="account-bottom-note">
        <ShieldCheck size={16} />
        <span>Your account information is handled securely.</span>
      </footer>
    </main>
  );
}
