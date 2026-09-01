import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { api, clearSession } from '../services/api';

export default function Admin() {
  const {
    user,
    products,
    setProducts,
    logout
  } = useStore();

  const nav = useNavigate();

  const [query, setQuery] = React.useState('');
  const [edit, setEdit] = React.useState(null);
  const [orders, setOrders] = React.useState([]);
  const [error, setError] = React.useState('');

  React.useEffect(() => {
    if (!user) {
      nav('/admin/login', { replace: true });
      return;
    }

    if (user.role !== 'ADMIN') {
      nav('/', { replace: true });
      return;
    }

    Promise.all([
      api('/api/products'),
      api('/api/admin/orders')
    ])
      .then(([ps, os]) => {
        setProducts(ps);
        setOrders(os);
      })
      .catch(e => setError(e.message));
  }, [user, nav, setProducts]);

  if (!user || user.role !== 'ADMIN') {
    return null;
  }

  const filtered = products.filter(p =>
    p.name.toLowerCase().includes(query.toLowerCase())
  );

  // -----------------------------
  // SAVE PRODUCT
  // -----------------------------

  const save = async e => {
    e.preventDefault();
    setError('');

    const f = new FormData(e.currentTarget);

    const payload = {
      name: f.get('name'),
      price: Number(f.get('price')),
      compareAtPrice:
        Number(f.get('compareAtPrice')) || null,
      category: f.get('category'),
      stock: Number(f.get('stock')) || 0,
      sizes: f
        .get('sizes')
        .split(',')
        .map(x => x.trim())
        .filter(Boolean),
      images: [f.get('image')],
      description: f.get('description'),
      details: f.get('details'),
      slug: (f.get('name') || 'product')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
    };

    try {
      const p = edit.id
        ? await api(`/api/admin/products/${edit.id}`, {
            method: 'PATCH',
            body: JSON.stringify(payload)
          })
        : await api('/api/admin/products', {
            method: 'POST',
            body: JSON.stringify(payload)
          });

      setProducts(
        edit.id
          ? products.map(x =>
              x.id === edit.id ? p : x
            )
          : [p, ...products]
      );

      setEdit(null);
    } catch (err) {
      setError(err.message);
    }
  };

  // -----------------------------
  // DELETE PRODUCT
  // -----------------------------

  const del = async id => {
    if (!confirm('Delete this product?')) {
      return;
    }

    try {
      await api(`/api/admin/products/${id}`, {
        method: 'DELETE'
      });

      setProducts(
        products.filter(x => x.id !== id)
      );
    } catch (err) {
      setError(err.message);
    }
  };

  // -----------------------------
  // DELETE ORDER
  // -----------------------------

  const deleteOrder = async id => {
    if (!confirm('Delete this order permanently?')) {
      return;
    }

    setError('');

    try {
      await api(`/api/admin/orders/${id}`, {
        method: 'DELETE'
      });

      setOrders(prev =>
        prev.filter(order => order.id !== id)
      );
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <main className="admin container">

      {/* -----------------------------
          ADMIN HEADER
      ----------------------------- */}

      <div className="shop-title">
        <div>
          <span className="eyebrow">
            STORE CONTROL
          </span>

          <h1>
            Admin dashboard
          </h1>

          <p>
            {products.length} products · {orders.length} orders
          </p>
        </div>

        <button
          className="btn ghost"
          onClick={() => {
            logout();
            clearSession();
            nav('/');
          }}
        >
          Sign out
        </button>
      </div>

      {/* -----------------------------
          ERROR
      ----------------------------- */}

      {error && (
        <div className="form-error">
          {error}
        </div>
      )}

      {/* -----------------------------
          PRODUCT TOOLBAR
      ----------------------------- */}

      <div className="admin-toolbar">

        <input
          className="admin-search"
          placeholder="Search catalog"
          value={query}
          onChange={e =>
            setQuery(e.target.value)
          }
        />

        <button
          className="btn primary"
          onClick={() => setEdit({})}
        >
          Add product
        </button>

      </div>

      {/* -----------------------------
          PRODUCT FORM
      ----------------------------- */}

      {edit && (
        <form
          className="admin-form"
          onSubmit={save}
        >

          <h2>
            {edit.id
              ? 'Edit product'
              : 'Add product'}
          </h2>

          <div className="two">

            <input
              name="name"
              defaultValue={edit.name || ''}
              placeholder="Product name"
              required
            />

            <select
              name="category"
              defaultValue={
                edit.category || 'Unisex'
              }
            >
              <option>Men</option>
              <option>Women</option>
              <option>Unisex</option>
              <option>Kids</option>
            </select>

          </div>

          <div className="two">

            <input
              name="price"
              type="number"
              defaultValue={
                edit.price || 699
              }
              min="1"
              required
            />

            <input
              name="compareAtPrice"
              type="number"
              defaultValue={
                edit.compareAtPrice || ''
              }
              min="0"
              placeholder="Compare-at price"
            />

          </div>

          <div className="two">

            <input
              name="stock"
              type="number"
              defaultValue={
                edit.stock ?? 10
              }
              min="0"
            />

            <input
              name="sizes"
              defaultValue={(
                edit.sizes || [
                  'S',
                  'M',
                  'L',
                  'XL'
                ]
              ).join(', ')}
              required
            />

          </div>

          <input
            name="image"
            defaultValue={
              edit.images?.[0] || ''
            }
            placeholder="Image URL"
            required
          />

          <input
            name="description"
            defaultValue={
              edit.description || ''
            }
            placeholder="Short description"
            required
          />

          <textarea
            name="details"
            defaultValue={
              edit.details || ''
            }
            placeholder="Product details"
            rows="3"
            required
          />

          <div className="hero-actions">

            <button
              className="btn primary"
            >
              Save
            </button>

            <button
              type="button"
              className="btn ghost"
              onClick={() =>
                setEdit(null)
              }
            >
              Cancel
            </button>

          </div>

        </form>
      )}

      {/* -----------------------------
          PRODUCTS
      ----------------------------- */}

      <div className="admin-table">

        {filtered.map(p => (

          <div key={p.id}>

            <img
              src={p.images[0]}
              alt=""
            />

            <span>

              <b>
                {p.name}
              </b>

              <small>
                {p.category} · ₹
                {p.price} · stock {p.stock}
              </small>

            </span>

            <button
              onClick={() =>
                setEdit(p)
              }
            >
              Edit
            </button>

            <button
              onClick={() =>
                del(p.id)
              }
            >
              Delete
            </button>

          </div>

        ))}

      </div>

      {/* -----------------------------
          ORDERS
      ----------------------------- */}

      <section className="admin-orders">

        <div className="orders-header">

          <h2>
            Orders
          </h2>

          <span>
            {orders.length} total
          </span>

        </div>

        {orders.length ? (

          orders.map(o => (

            <div
              className="order-card"
              key={o.id}
            >

              <div className="order-content">

                <b>
                  Order #{o.id}
                </b>

                <span>
                  {o.user?.email || 'Unknown customer'}
                  {' · '}
                  {o.status}
                  {' · ₹'}
                  {o.total.toLocaleString(
                    'en-IN'
                  )}
                </span>

                {o.items?.map(i => (

                  <small key={i.id}>
                    {i.name}
                    {' · '}
                    Size: {i.size}
                    {' · '}
                    ×{i.quantity}
                  </small>

                ))}

              </div>

              <button
                className="delete-order"
                onClick={() =>
                  deleteOrder(o.id)
                }
              >
                Delete
              </button>

            </div>

          ))

        ) : (

          <p>
            No orders yet.
          </p>

        )}

      </section>

    </main>
  );
}