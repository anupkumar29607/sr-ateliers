import React from 'react';
import { Heart, Search, ShoppingBag, User, Menu, X } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useStore } from '../context/StoreContext';

export default function Header() {
  const { totals, wishlist, user } = useStore();
  const [open, setOpen] = React.useState(false);
  const [search, setSearch] = React.useState('');
  const nav = useNavigate();

  const submit = e => {
    e.preventDefault();
    nav(`/shop?q=${encodeURIComponent(search)}`);
    setOpen(false);
  };

  return (
    <header className="header">
      <div className="topbar">
        Free shipping on orders above ₹2,499 <span>Easy 7-day returns</span>
      </div>

      <nav className="nav container">
        <Link className="logo" to="/">
          <img src="/logo.jpeg" alt="SR Atliers" />
        </Link>

        <form className="search" onSubmit={submit}>
          <Search size={18} />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search t-shirts, hoodies, anime..."
          />
          <button>Search</button>
        </form>

        <div className="actions">
          <Link to="/wishlist" aria-label="Wishlist">
            <Heart />
            <b>{wishlist.length}</b>
          </Link>

          <Link to={user ? '/account' : '/login'} aria-label="Account">
            <User />
          </Link>

          <Link to="/cart" aria-label="Cart">
            <ShoppingBag />
            <b>{totals.count}</b>
          </Link>

          <button
            className="menu-btn"
            onClick={() => setOpen(!open)}
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </nav>

      {open && (
        <div className="mobile-nav container">
          <Link to="/shop" onClick={() => setOpen(false)}>Shop</Link>
          <Link to="/shop?category=Men" onClick={() => setOpen(false)}>Men</Link>
          <Link to="/shop?category=Women" onClick={() => setOpen(false)}>Women</Link>
          <Link to="/shop?category=Unisex" onClick={() => setOpen(false)}>Unisex</Link>
        </div>
      )}
    </header>
  );
}