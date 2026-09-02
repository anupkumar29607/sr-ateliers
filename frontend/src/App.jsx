import React from 'react';
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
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
    <footer>
      <div className="container footer-grid">
        <div>
          <Link className="logo" to="/">
            SR <em>ATLIERS</em>
          </Link>
          <p>Contemporary graphic fashion made for everyday expression.</p>
        </div>

        <div>
          <h4>Shop</h4>
          <Link to="/shop">All products</Link>
          <Link to="/shop?category=Men">Men</Link>
          <Link to="/shop?category=Women">Women</Link>
          <Link to="/shop?category=Unisex">Unisex</Link>
        </div>

        <div>
          <h4>Help</h4>
          <Link to="/account">My account</Link>
          <Link to="/wishlist">Wishlist</Link>
          <Link to="/cart">Cart</Link>
          <Link to="/checkout">Checkout</Link>
        </div>

        <div>
          <h4>Policies</h4>
          <span>Shipping & delivery</span>
          <span>Returns & refunds</span>
          <span>Privacy policy</span>
          <span>Terms & conditions</span>
        </div>
      </div>

      <div className="container copyright">
        © 2026 SR ATLIERS. All rights reserved.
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