import React from 'react';
import { ArrowRight, Heart, ShoppingBag } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import ProductCard from '../components/ProductCard';

export default function Wishlist() {
  const { products, wishlist } = useStore();

  const savedIds = new Set((Array.isArray(wishlist) ? wishlist : []).map(String));
  const items = products.filter((product) => savedIds.has(String(product.id)));

  return (
    <main className="wishlist-page container wishlist-editorial">
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <Link to="/">Home</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">Wishlist</span>
      </nav>

      <header className="wishlist-heading">
        <div>
          <span className="eyebrow">SAVED FOR LATER</span>
          <h1>Your wishlist<span>.</span></h1>
          <p>
            {items.length
              ? `${items.length} ${items.length === 1 ? 'piece' : 'pieces'} saved for another day.`
              : 'The pieces you love, all in one place.'}
          </p>
        </div>
        {items.length > 0 && (
          <Link to="/shop" className="wishlist-continue-link">
            Continue exploring <ArrowRight size={15} />
          </Link>
        )}
      </header>

      {items.length ? (
        <>
          <div className="wishlist-results-line">
            <span>YOUR SAVED EDIT</span>
            <span>{String(items.length).padStart(2, '0')} {items.length === 1 ? 'ITEM' : 'ITEMS'}</span>
          </div>
          <div className="product-grid wishlist-product-grid">
            {items.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
          <div className="wishlist-bottom-link">
            <Heart size={15} />
            <span>Keep the pieces that feel like you.</span>
            <Link to="/shop">Discover more <ArrowRight size={14} /></Link>
          </div>
        </>
      ) : (
        <section className="wishlist-empty-state">
          <div className="wishlist-empty-art" aria-hidden="true">
            <Heart size={30} strokeWidth={1.2} />
          </div>
          <span className="eyebrow">NOTHING SAVED — YET</span>
          <h2>A little room for something special.</h2>
          <p>
            Tap the heart on any piece you love and it will be waiting for you here.
          </p>
          <Link className="btn primary wishlist-empty-button" to="/shop">
            <ShoppingBag size={16} /> Explore the collection <ArrowRight size={15} />
          </Link>
        </section>
      )}
    </main>
  );
}
