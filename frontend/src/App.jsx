import React from 'react';
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import { ArrowUpRight, Instagram } from 'lucide-react';

import Header from './components/Header';
import { StoreProvider } from './context/StoreContext';
import Home from './pages/Home';
import Shop from './pages/Shop';
import Product from './pages/Product';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import Auth from './pages/Auth';
import Account from './pages/Account';
import Wishlist from './pages/Wishlist';
import Admin from './pages/Admin';

function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div className="footer-brand">
          <Link className="footer-logo" to="/" aria-label="SR Atliers home">
            <img src="/logo.jpeg" alt="SR Atliers" loading="lazy" />
          </Link>
          <p>
            Considered style. Everyday expression. Pieces for making your own
            point of view.
          </p>
          <a
            className="footer-social"
            href="https://www.instagram.com/"
            target="_blank"
            rel="noreferrer"
            aria-label="Visit Instagram"
          >
            <Instagram size={16} />
            <span>Follow SR Atliers</span>
            <ArrowUpRight size={15} />
          </a>
        </div>

        <nav className="footer-column" aria-label="Shop links">
          <h4>Shop</h4>
          <Link to="/shop">All products</Link>
          <Link to="/shop?sort=newest">New arrivals</Link>
          <Link to="/shop?category=Women">Women</Link>
          <Link to="/shop?category=Men">Men</Link>
          <Link to="/shop?category=Unisex">Unisex</Link>
        </nav>

        <nav className="footer-column" aria-label="Customer links">
          <h4>Your account</h4>
          <Link to="/account">My account</Link>
          <Link to="/wishlist">Wishlist</Link>
          <Link to="/cart">Shopping bag</Link>
          <Link to="/checkout">Checkout</Link>
        </nav>

        <div className="footer-column footer-contact">
          <h4>Need help?</h4>
          <a href="mailto:sratliers@gmail.com">Contact us</a>
          <a href="mailto:sratliers@gmail.com?subject=Shipping%20enquiry">Shipping enquiries</a>
          <a href="mailto:sratliers@gmail.com?subject=Returns%20enquiry">Returns enquiries</a>
          <a href="mailto:sratliers@gmail.com?subject=Size%20guide%20enquiry">Size guide</a>
        </div>
      </div>

      <div className="container footer-bottom">
        <span>© 2026 SR ATLIERS. All rights reserved.</span>
        <span className="footer-note">Wear it your way.</span>
      </div>
    </footer>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <StoreProvider>
        <Header />

        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/shop" element={<Shop />} />
          <Route path="/product/:slug" element={<Product />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/login" element={<Auth />} />
          <Route path="/signup" element={<Auth />} />
          <Route path="/account" element={<Account />} />
          <Route path="/wishlist" element={<Wishlist />} />
          <Route path="/admin" element={<Admin />} />
          <Route path="/admin/login" element={<Auth />} />
        </Routes>

        <Footer />
      </StoreProvider>
    </BrowserRouter>
  );
}
