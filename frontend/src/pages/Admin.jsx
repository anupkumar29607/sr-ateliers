import React from 'react';
import {
  ArrowDownRight,
  ArrowUpRight,
  Boxes,
  CheckCircle2,
  CircleAlert,
  ClipboardList,
  LogOut,
  Package,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  Trash2,
  X,
  Pencil,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { api, clearSession } from '../services/api';

const money = (value) => `₹${(Number(value) || 0).toLocaleString('en-IN')}`;
const stockLabel = (stock) => {
  const amount = Number(stock) || 0;
  if (amount <= 0) return 'Out of stock';
  if (amount <= 5) return 'Low stock';
  return 'In stock';
};

export default function Admin() {
  const { user, products, setProducts, logout } = useStore();
  const navigate = useNavigate();

  const [query, setQuery] = React.useState('');
  const [categoryFilter, setCategoryFilter] = React.useState('All');
  const [stockFilter, setStockFilter] = React.useState('All');
  const [edit, setEdit] = React.useState(null);
  const [orders, setOrders] = React.useState([]);
  const [error, setError] = React.useState('');
  const [notice, setNotice] = React.useState('');
  const [loading, setLoading] = React.useState(true);
  const [saving, setSaving] = React.useState(false);
  const [deletingId, setDeletingId] = React.useState(null);

  const loadDashboard = React.useCallback(async () => {
    if (!user || user.role !== 'ADMIN') return;
    setLoading(true);
    setError('');
    try {
      const [productResponse, orderResponse] = await Promise.all([
        api('/api/products'),
        api('/api/admin/orders'),
      ]);
      setProducts(Array.isArray(productResponse) ? productResponse : []);
      setOrders(Array.isArray(orderResponse) ? orderResponse : []);
    } catch (err) {
      setError(err?.message || 'Could not load the dashboard. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [user, setProducts]);

  React.useEffect(() => {
    if (!user) {
      navigate('/admin/login', { replace: true });
      return;
    }
    if (user.role !== 'ADMIN') {
      navigate('/', { replace: true });
      return;
    }
    loadDashboard();
  }, [user, navigate, loadDashboard]);

  const filteredProducts = React.useMemo(() => {
    const term = query.trim().toLowerCase();
    return products.filter((product) => {
      const searchable = [
        product.name,
        product.slug,
        product.category,
        product.subcategory,
        product.description,
      ].filter(Boolean).join(' ').toLowerCase();
      const matchesQuery = !term || searchable.includes(term);
      const matchesCategory = categoryFilter === 'All' ||
        String(product.category || '').toLowerCase() === categoryFilter.toLowerCase();
      const amount = Number(product.stock) || 0;
      const matchesStock = stockFilter === 'All' ||
        (stockFilter === 'Out' && amount <= 0) ||
        (stockFilter === 'Low' && amount > 0 && amount <= 5) ||
        (stockFilter === 'Available' && amount > 5);
      return matchesQuery && matchesCategory && matchesStock;
    });
  }, [products, query, categoryFilter, stockFilter]);

  const totalUnits = products.reduce((sum, product) => sum + Math.max(0, Number(product.stock) || 0), 0);
  const lowStockCount = products.filter((product) => {
    const stock = Number(product.stock) || 0;
    return stock > 0 && stock <= 5;
  }).length;
  const outOfStockCount = products.filter((product) => (Number(product.stock) || 0) <= 0).length;
  const orderValue = orders.reduce((sum, order) => sum + (Number(order.total) || 0), 0);

  const signOut = () => {
    logout();
    clearSession();
    navigate('/');
  };

  const saveProduct = async (event) => {
    event.preventDefault();
    if (!edit || saving) return;
    setError('');
    setNotice('');
    const form = new FormData(event.currentTarget);
    const name = String(form.get('name') || '').trim();
    const image = String(form.get('image') || '').trim();
    const sizes = String(form.get('sizes') || '').split(',').map((size) => size.trim()).filter(Boolean);
    const payload = {
      name,
      price: Number(form.get('price')),
      compareAtPrice: Number(form.get('compareAtPrice')) || null,
      category: String(form.get('category') || 'Unisex'),
      stock: Math.max(0, Number(form.get('stock')) || 0),
      sizes,
      images: [image],
      description: String(form.get('description') || '').trim(),
      details: String(form.get('details') || '').trim(),
      slug: (name || 'product').toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
    };
    if (!name || !image || !payload.description || !sizes.length || !Number.isFinite(payload.price) || payload.price <= 0) {
      setError('Please complete the required product fields with a valid price, image URL, and at least one size.');
      return;
    }
    setSaving(true);
    try {
      const saved = edit.id
        ? await api(`/api/admin/products/${edit.id}`, { method: 'PATCH', body: JSON.stringify(payload) })
        : await api('/api/admin/products', { method: 'POST', body: JSON.stringify(payload) });
      setProducts((current) => edit.id
        ? current.map((product) => product.id === edit.id ? saved : product)
        : [saved, ...current]);
      setEdit(null);
      setNotice(edit.id ? 'Product updated successfully.' : 'Product added successfully.');
    } catch (err) {
      setError(err?.message || 'Could not save this product.');
    } finally {
      setSaving(false);
    }
  };

  const deleteProduct = async (id) => {
    if (!window.confirm('Delete this product? This action cannot be undone.')) return;
    setError('');
    setNotice('');
    setDeletingId(id);
    try {
      await api(`/api/admin/products/${id}`, { method: 'DELETE' });
      setProducts((current) => current.filter((product) => product.id !== id));
      setNotice('Product deleted.');
    } catch (err) {
      setError(err?.message || 'Could not delete this product.');
    } finally {
      setDeletingId(null);
    }
  };

  const deleteOrder = async (id) => {
    if (!window.confirm('Delete this order permanently? This action cannot be undone.')) return;
    setError('');
    setNotice('');
    setDeletingId(id);
    try {
      await api(`/api/admin/orders/${id}`, { method: 'DELETE' });
      setOrders((current) => current.filter((order) => order.id !== id));
      setNotice('Order deleted.');
    } catch (err) {
      setError(err?.message || 'Could not delete this order.');
    } finally {
      setDeletingId(null);
    }
  };

  if (!user || user.role !== 'ADMIN') return null;

  return (
    <main className="admin container admin-editorial">
      <style>{`
        .admin-editorial{padding-top:38px;padding-bottom:80px;color:#24231f}
        .admin-editorial *{box-sizing:border-box}
        .admin-hero{display:flex;justify-content:space-between;align-items:flex-end;gap:24px;padding:14px 0 30px;border-bottom:1px solid #e5e0d7}
        .admin-hero h1{margin:8px 0 10px;font-family:Georgia,'Times New Roman',serif;font-size:clamp(34px,5vw,58px);font-weight:400;letter-spacing:-.045em}
        .admin-hero p{margin:0;color:#777267;font-size:13px}
        .admin-hero-actions{display:flex;gap:9px;flex-wrap:wrap}
        .admin-action{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:42px;padding:0 15px;border:1px solid #d9d3c8;background:transparent;color:#282720;font-size:11px;letter-spacing:.06em;cursor:pointer}
        .admin-action-dark{background:#24231f;border-color:#24231f;color:#fffdf7}
        .admin-action:disabled{opacity:.55;cursor:wait}
        .admin-metrics{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin:22px 0 38px}
        .admin-metric{min-width:0;padding:19px 18px;border:1px solid #e5e0d7;background:#fbfaf7}
        .admin-metric-top{display:flex;justify-content:space-between;align-items:center;color:#777267;font-size:10px;letter-spacing:.1em;text-transform:uppercase}
        .admin-metric-icon{display:grid;place-items:center;width:32px;height:32px;border:1px solid #e5e0d7;border-radius:50%;color:#514e43}
        .admin-metric strong{display:block;margin:18px 0 5px;font-family:Georgia,'Times New Roman',serif;font-size:31px;font-weight:400;letter-spacing:-.03em}
        .admin-metric small{color:#777267;font-size:11px}
        .admin-section{margin-top:34px}
        .admin-section-heading{display:flex;align-items:flex-end;justify-content:space-between;gap:15px;margin-bottom:17px}
        .admin-section-heading h2{margin:5px 0 0;font-family:Georgia,'Times New Roman',serif;font-size:29px;font-weight:400;letter-spacing:-.03em}
        .admin-section-heading p{margin:6px 0 0;color:#777267;font-size:12px}
        .admin-count{color:#777267;font-size:11px;white-space:nowrap}
        .admin-toolbar-editorial{display:flex;align-items:center;gap:10px;margin-bottom:15px}
        .admin-search-wrap{display:flex;align-items:center;gap:10px;flex:1;min-width:0;padding:0 12px;border:1px solid #ded9cf;background:#fbfaf7}
        .admin-search-wrap svg{flex-shrink:0;color:#777267}
        .admin-search-wrap input{width:100%;min-width:0;height:43px;border:0;outline:0;background:transparent;color:inherit;font:inherit;font-size:12px}
        .admin-filter-select{height:45px;max-width:170px;padding:0 30px 0 12px;border:1px solid #ded9cf;background:#fbfaf7;color:#35342d;font:inherit;font-size:11px}
        .admin-product-list{border-top:1px solid #e5e0d7}
        .admin-product-row{display:grid;grid-template-columns:72px minmax(0,1fr) auto auto;align-items:center;gap:15px;padding:13px 0;border-bottom:1px solid #e5e0d7}
        .admin-product-image{width:72px;height:84px;overflow:hidden;background:#eeece5}
        .admin-product-image img{width:100%;height:100%;object-fit:cover}
        .admin-product-name{display:block;margin-bottom:6px;color:#292820;font-size:13px;font-weight:600}
        .admin-product-meta{display:flex;flex-wrap:wrap;gap:7px 12px;color:#777267;font-size:11px}
        .admin-stock-pill{display:inline-flex;align-items:center;gap:5px;padding:5px 8px;border:1px solid #e5e0d7;color:#5d594d;font-size:10px;white-space:nowrap}
        .admin-stock-pill:before{content:'';width:5px;height:5px;border-radius:50%;background:#827e73}
        .admin-stock-low{border-color:#e8d5ad;color:#8a5b16}
        .admin-stock-low:before{background:#c18b36}
        .admin-stock-out{border-color:#e6c8c3;color:#9a3e35}
        .admin-stock-out:before{background:#b54c42}
        .admin-row-actions{display:flex;gap:6px}
        .admin-icon-action{display:inline-flex;align-items:center;justify-content:center;width:36px;height:36px;border:1px solid #e5e0d7;background:transparent;color:#393831;cursor:pointer}
        .admin-icon-action:hover{border-color:#aaa396}
        .admin-icon-action-danger{color:#9a3e35}
        .admin-empty{padding:34px 20px;text-align:center;border:1px dashed #d9d3c8;color:#777267;font-size:13px}
        .admin-order-list{display:grid;gap:10px}
        .admin-order-card{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:18px;padding:19px;border:1px solid #e5e0d7;background:#fbfaf7}
        .admin-order-top{display:flex;align-items:center;flex-wrap:wrap;gap:8px 12px;margin-bottom:9px}
        .admin-order-id{font-size:12px;font-weight:700}
        .admin-order-status{padding:5px 8px;background:#efede6;color:#5b574c;font-size:9px;letter-spacing:.08em;text-transform:uppercase}
        .admin-order-total{font-family:Georgia,'Times New Roman',serif;font-size:22px;white-space:nowrap}
        .admin-order-customer{margin:0 0 9px;color:#777267;font-size:12px;overflow-wrap:anywhere}
        .admin-order-items{display:flex;flex-wrap:wrap;gap:6px}
        .admin-order-item{padding:5px 7px;border:1px solid #e5e0d7;color:#555146;font-size:10px}
        .admin-form-backdrop{position:fixed;inset:0;z-index:300;display:flex;justify-content:flex-end;background:rgba(28,27,23,.45);backdrop-filter:blur(3px)}
        .admin-form-panel{width:min(560px,100%);height:100%;overflow:auto;padding:28px;background:#f9f7f2;box-shadow:-15px 0 45px #00000014}
        .admin-form-panel-head{display:flex;justify-content:space-between;align-items:flex-start;gap:15px;padding-bottom:20px;border-bottom:1px solid #e5e0d7}
        .admin-form-panel h2{margin:6px 0 0;font-family:Georgia,'Times New Roman',serif;font-size:30px;font-weight:400}
        .admin-form-grid{display:grid;grid-template-columns:1fr 1fr;gap:15px;margin:22px 0}
        .admin-form-field{display:flex;flex-direction:column;gap:7px;min-width:0}
        .admin-form-field-full{grid-column:1/-1}
        .admin-form-field span{color:#555146;font-size:10px;letter-spacing:.08em;text-transform:uppercase}
        .admin-form-field input,.admin-form-field select,.admin-form-field textarea{width:100%;min-width:0;padding:12px;border:1px solid #ded9cf;border-radius:0;background:#fffefa;color:#282720;font:inherit;font-size:12px}
        .admin-form-field textarea{resize:vertical}
        .admin-form-panel-actions{display:flex;gap:9px;padding-top:18px;border-top:1px solid #e5e0d7}
        .admin-banner{display:flex;align-items:flex-start;gap:10px;margin:15px 0;padding:12px 14px;font-size:12px;line-height:1.5}
        .admin-banner svg{flex-shrink:0;margin-top:1px}
        .admin-banner-error{border:1px solid #e6c8c3;background:#fff7f5;color:#923b32}
        .admin-banner-success{border:1px solid #d7e2d1;background:#f6faf3;color:#405d39}
        @media(max-width:800px){.admin-metrics{grid-template-columns:repeat(2,minmax(0,1fr))}.admin-hero{align-items:flex-start;flex-direction:column}.admin-hero-actions{width:100%}.admin-product-row{grid-template-columns:58px minmax(0,1fr) auto;gap:10px}.admin-product-image{width:58px;height:70px}.admin-product-row>.admin-stock-pill{grid-column:2;grid-row:2;justify-self:start}.admin-row-actions{grid-column:3;grid-row:1/3;flex-direction:column}.admin-toolbar-editorial{flex-wrap:wrap}.admin-search-wrap{flex-basis:100%}.admin-filter-select{flex:1;max-width:none}.admin-order-card{grid-template-columns:minmax(0,1fr) auto;padding:14px}.admin-form-panel{padding:22px 18px}}
        @media(max-width:460px){.admin-editorial{padding-top:22px}.admin-metric{padding:14px}.admin-metric strong{font-size:27px}.admin-metric-top{font-size:9px}.admin-section-heading h2{font-size:25px}.admin-product-row{grid-template-columns:48px minmax(0,1fr) auto;gap:9px}.admin-product-image{width:48px;height:60px}.admin-product-name{font-size:12px}.admin-product-meta{font-size:10px}.admin-order-total{font-size:18px}.admin-form-grid{grid-template-columns:1fr}.admin-form-field-full{grid-column:auto}.admin-order-card{gap:10px}.admin-hero-actions .admin-action{flex:1}}
      `}</style>

      <header className="admin-hero">
        <div>
          <span className="eyebrow">SR ATLIERS / STORE CONTROL</span>
          <h1>Admin dashboard<span>.</span></h1>
          <p>Manage your collection, monitor inventory, and review orders.</p>
        </div>
        <div className="admin-hero-actions">
          <button type="button" className="admin-action" onClick={loadDashboard} disabled={loading}>
            <RefreshCw size={15} className={loading ? 'admin-spin' : ''} /> {loading ? 'Refreshing…' : 'Refresh data'}
          </button>
          <button type="button" className="admin-action" onClick={signOut}>
            <LogOut size={15} /> Sign out
          </button>
        </div>
      </header>

      {error && <div className="admin-banner admin-banner-error" role="alert"><CircleAlert size={17} /><span>{error}</span><button className="admin-icon-action" type="button" aria-label="Dismiss error" onClick={() => setError('')}><X size={15} /></button></div>}
      {notice && <div className="admin-banner admin-banner-success" role="status"><CheckCircle2 size={17} /><span>{notice}</span><button className="admin-icon-action" type="button" aria-label="Dismiss message" onClick={() => setNotice('')}><X size={15} /></button></div>}

      <section className="admin-metrics" aria-label="Store overview">
        <article className="admin-metric">
          <div className="admin-metric-top"><span>Products</span><span className="admin-metric-icon"><Package size={16} /></span></div>
          <strong>{loading ? '—' : products.length}</strong>
          <small>Items in your catalog</small>
        </article>
        <article className="admin-metric">
          <div className="admin-metric-top"><span>Orders</span><span className="admin-metric-icon"><ClipboardList size={16} /></span></div>
          <strong>{loading ? '—' : orders.length}</strong>
          <small>Orders returned by the server</small>
        </article>
        <article className="admin-metric">
          <div className="admin-metric-top"><span>Units in stock</span><span className="admin-metric-icon"><Boxes size={16} /></span></div>
          <strong>{loading ? '—' : totalUnits.toLocaleString('en-IN')}</strong>
          <small>{lowStockCount} low-stock · {outOfStockCount} out of stock</small>
        </article>
        <article className="admin-metric">
          <div className="admin-metric-top"><span>Order value</span><span className="admin-metric-icon"><ArrowUpRight size={16} /></span></div>
          <strong>{loading ? '—' : money(orderValue)}</strong>
          <small>Sum of currently listed order totals</small>
        </article>
      </section>

      <section className="admin-section">
        <div className="admin-section-heading">
          <div><span className="eyebrow">YOUR CATALOG</span><h2>Products</h2><p>Search, edit, and keep an eye on stock levels.</p></div>
          <span className="admin-count">{filteredProducts.length} of {products.length} shown</span>
        </div>

        <div className="admin-toolbar-editorial">
          <label className="admin-search-wrap"><Search size={16} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search product name, category, or description" aria-label="Search products" /></label>
          <select className="admin-filter-select" value={categoryFilter} onChange={(event) => setCategoryFilter(event.target.value)} aria-label="Filter products by category">
            <option value="All">All categories</option><option value="Men">Men</option><option value="Women">Women</option><option value="Unisex">Unisex</option><option value="Kids">Kids</option>
          </select>
          <select className="admin-filter-select" value={stockFilter} onChange={(event) => setStockFilter(event.target.value)} aria-label="Filter products by stock">
            <option value="All">All stock levels</option><option value="Available">In stock</option><option value="Low">Low stock (1–5)</option><option value="Out">Out of stock</option>
          </select>
          <button type="button" className="admin-action admin-action-dark" onClick={() => { setError(''); setNotice(''); setEdit({}); }}><Plus size={16} /> Add product</button>
        </div>

        <div className="admin-product-list">
          {loading ? <div className="admin-empty">Loading your catalog…</div> : filteredProducts.length ? filteredProducts.map((product) => {
            const stock = Number(product.stock) || 0;
            const stockClass = stock <= 0 ? 'admin-stock-out' : stock <= 5 ? 'admin-stock-low' : '';
            return (
              <article className="admin-product-row" key={product.id}>
                <div className="admin-product-image">{product.images?.[0] ? <img src={product.images[0]} alt={product.name || 'Product'} loading="lazy" /> : null}</div>
                <div>
                  <strong className="admin-product-name">{product.name}</strong>
                  <div className="admin-product-meta"><span>{product.category || 'Uncategorized'}</span><span>{money(product.price)}</span><span>{Array.isArray(product.sizes) ? product.sizes.join(' / ') : 'Sizes not listed'}</span></div>
                </div>
                <span className={`admin-stock-pill ${stockClass}`}>{stockLabel(stock)} · {stock}</span>
                <div className="admin-row-actions">
                  <button type="button" className="admin-icon-action" aria-label={`Edit ${product.name}`} title="Edit product" onClick={() => { setError(''); setNotice(''); setEdit(product); }}><Pencil size={15} /></button>
                  <button type="button" className="admin-icon-action admin-icon-action-danger" aria-label={`Delete ${product.name}`} title="Delete product" disabled={deletingId === product.id} onClick={() => deleteProduct(product.id)}><Trash2 size={15} /></button>
                </div>
              </article>
            );
          }) : <div className="admin-empty">No products match these filters.</div>}
        </div>
      </section>

      <section className="admin-section">
        <div className="admin-section-heading">
          <div><span className="eyebrow">CUSTOMER ACTIVITY</span><h2>Orders</h2><p>Review orders returned by your existing admin API.</p></div>
          <span className="admin-count">{orders.length} total</span>
        </div>
        <div className="admin-order-list">
          {loading ? <div className="admin-empty">Loading orders…</div> : orders.length ? orders.map((order) => (
            <article className="admin-order-card" key={order.id}>
              <div>
                <div className="admin-order-top"><strong className="admin-order-id">Order #{order.id}</strong><span className="admin-order-status">{String(order.status || 'Pending').replace(/[_-]/g, ' ')}</span></div>
                <p className="admin-order-customer">{order.user?.name || 'Customer'} · {order.user?.email || 'Email unavailable'}</p>
                <div className="admin-order-items">
                  {order.items?.length ? order.items.map((item) => <span className="admin-order-item" key={item.id || `${item.name}-${item.size}`}>{item.name || item.product?.name || 'Product'} · {item.size || 'Size n/a'} ×{item.quantity || 1}</span>) : <span className="admin-order-item">No item details returned</span>}
                </div>
              </div>
              <div>
                <strong className="admin-order-total">{money(order.total)}</strong>
                <div className="admin-row-actions" style={{ justifyContent: 'flex-end', marginTop: 12 }}>
                  <button type="button" className="admin-icon-action admin-icon-action-danger" title="Delete order" aria-label={`Delete order ${order.id}`} disabled={deletingId === order.id} onClick={() => deleteOrder(order.id)}><Trash2 size={15} /></button>
                </div>
              </div>
            </article>
          )) : <div className="admin-empty">No orders yet. New customer orders will appear here.</div>}
        </div>
      </section>

      {edit && (
        <div className="admin-form-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget && !saving) setEdit(null); }}>
          <section className="admin-form-panel" role="dialog" aria-modal="true" aria-labelledby="admin-product-form-title">
            <div className="admin-form-panel-head">
              <div><span className="eyebrow">CATALOG MANAGEMENT</span><h2 id="admin-product-form-title">{edit.id ? 'Edit product' : 'Add a product'}</h2></div>
              <button type="button" className="admin-icon-action" aria-label="Close product form" disabled={saving} onClick={() => setEdit(null)}><X size={18} /></button>
            </div>
            <form onSubmit={saveProduct}>
              <div className="admin-form-grid">
                <label className="admin-form-field admin-form-field-full"><span>Product name *</span><input name="name" defaultValue={edit.name || ''} placeholder="e.g. Everyday Graphic Tee" required maxLength={160} /></label>
                <label className="admin-form-field"><span>Category *</span><select name="category" defaultValue={edit.category || 'Unisex'}><option>Men</option><option>Women</option><option>Unisex</option><option>Kids</option></select></label>
                <label className="admin-form-field"><span>Stock quantity *</span><input name="stock" type="number" defaultValue={edit.stock ?? 10} min="0" step="1" required /></label>
                <label className="admin-form-field"><span>Selling price (₹) *</span><input name="price" type="number" defaultValue={edit.price ?? 699} min="1" step="1" required /></label>
                <label className="admin-form-field"><span>Compare-at price (₹)</span><input name="compareAtPrice" type="number" defaultValue={edit.compareAtPrice ?? ''} min="0" step="1" placeholder="Optional" /></label>
                <label className="admin-form-field admin-form-field-full"><span>Sizes (comma-separated) *</span><input name="sizes" defaultValue={(Array.isArray(edit.sizes) ? edit.sizes : ['S', 'M', 'L', 'XL']).join(', ')} placeholder="S, M, L, XL" required /></label>
                <label className="admin-form-field admin-form-field-full"><span>Product image URL *</span><input name="image" type="url" defaultValue={edit.images?.[0] || ''} placeholder="https://…" required /></label>
                <label className="admin-form-field admin-form-field-full"><span>Short description *</span><textarea name="description" defaultValue={edit.description || ''} placeholder="A short description for the storefront" rows={2} required maxLength={500} /></label>
                <label className="admin-form-field admin-form-field-full"><span>Product details *</span><textarea name="details" defaultValue={edit.details || ''} placeholder="Product information shown on the product page" rows={4} required maxLength={3000} /></label>
              </div>
              <div className="admin-form-panel-actions">
                <button className="admin-action admin-action-dark" type="submit" disabled={saving}>{saving ? 'Saving…' : edit.id ? 'Save changes' : 'Add product'}</button>
                <button className="admin-action" type="button" disabled={saving} onClick={() => setEdit(null)}>Cancel</button>
              </div>
            </form>
          </section>
        </div>
      )}
    </main>
  );
}
