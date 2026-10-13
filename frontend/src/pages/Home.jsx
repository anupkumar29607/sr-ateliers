import React from 'react';
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  Instagram,
  MoveUpRight,
  Sparkles,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import ProductCard from '../components/ProductCard';

const categoryCards = [
  {
    number: '01',
    title: 'Graphic essentials',
    note: 'Art you can wear',
    image:
      'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=1000&q=85',
    query: '/shop?category=Unisex',
    className: 'home-category-tall',
  },
  {
    number: '02',
    title: 'For him',
    note: 'Everyday, redefined',
    image:
      'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=900&q=85',
    query: '/shop?category=Men',
    className: '',
  },
  {
    number: '03',
    title: 'For her',
    note: 'Make it your own',
    image:
      'https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=900&q=85',
    query: '/shop?category=Women',
    className: '',
  },
];

export default function Home() {
  const { products } = useStore();
  const featured = products.slice(0, 4);
  const editorialProduct = products[4] || products[0];

  return (
    <main className="home-editorial">
      <section className="hero container home-hero-editorial">
        <div className="hero-copy">
          <span className="eyebrow">SR ATLIERS · THE NEW EDIT</span>
          <h1>Elegance, <span>without</span> the excess.</h1>
          <p>
            Thoughtful graphics. Easy silhouettes. Pieces that feel like you —
            not everybody else.
          </p>
          <div className="hero-actions">
            <Link className="btn primary" to="/shop?category=Women">
              Shop women <ArrowRight size={16} />
            </Link>
            <Link className="btn ghost" to="/shop?category=Men">
              Shop men <ArrowRight size={16} />
            </Link>
          </div>
          <div className="hero-footnote">
            <span>01 / EXPRESSION IN EVERY DETAIL</span>
            <ArrowDownRight size={17} />
          </div>
        </div>
        <div className="hero-art home-hero-image">
          <img
            src="https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=1400&q=90"
            alt="Contemporary fashion editorial from the SR Atliers new edit"
            fetchPriority="high"
          />
          <div className="hero-image-label">
            <span>THE EVERYDAY EDIT</span>
            <strong>Wear your point of view.</strong>
          </div>
          <span className="hero-image-index">SR—01</span>
        </div>
      </section>

      <div className="home-marquee" aria-label="SR Atliers, wear it your way">
        <div>
          <span>WEAR IT YOUR WAY</span><i>✳</i><span>MADE FOR YOUR IDENTITY</span><i>✳</i>
          <span>WEAR IT YOUR WAY</span><i>✳</i><span>MADE FOR YOUR IDENTITY</span><i>✳</i>
        </div>
      </div>

      <section className="section container home-new-edit">
        <div className="section-head home-section-head">
          <div>
            <span className="eyebrow">THE LATEST POINT OF VIEW</span>
            <h2>New arrivals<span className="heading-period">.</span></h2>
            <p className="section-intro">A considered edit of pieces made to be worn on repeat.</p>
          </div>
          <Link to="/shop" className="editorial-text-link">Explore the collection <ArrowUpRight size={17} /></Link>
        </div>
        {featured.length > 0 ? (
          <div className="product-grid home-featured-grid">
            {featured.map((product) => <ProductCard key={product.id} product={product} />)}
          </div>
        ) : (
          <div className="home-empty-state">Our next edit is being prepared. Check back soon.</div>
        )}
        <div className="home-collection-note">
          <span>THE SR ATLIERS COLLECTION</span>
          <p>Individuality, in the details. Discover graphic essentials and everyday favourites designed to go beyond a passing trend.</p>
          <Link to="/shop">Shop all pieces <ArrowRight size={16} /></Link>
        </div>
      </section>

      <section className="home-categories-section">
        <div className="container">
          <div className="section-head home-section-head">
            <div>
              <span className="eyebrow">FIND YOUR OWN WAY</span>
              <h2>Shop by mood<span className="heading-period">.</span></h2>
            </div>
            <p className="section-intro">Start with a feeling. Find the piece that fits.</p>
          </div>
          <div className="home-category-grid">
            {categoryCards.map((category) => (
              <Link className={`home-category-card ${category.className}`} to={category.query} key={category.number}>
                <img src={category.image} alt={category.title} loading="lazy" />
                <span className="home-category-number">{category.number}</span>
                <div className="home-category-caption">
                  <div><span>{category.note}</span><h3>{category.title}</h3></div>
                  <span className="home-round-arrow"><ArrowUpRight size={19} /></span>
                </div>
              </Link>
            ))}
          </div>
          <div className="home-category-foot"><span>DESIGNED TO BE YOURS</span><Link to="/shop">View every category <ArrowRight size={16} /></Link></div>
        </div>
      </section>

      <section className="home-brand-story">
        <div className="home-story-image">
          <img
            src={editorialProduct?.images?.[0] || 'https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=1100&q=85'}
            alt={editorialProduct ? `${editorialProduct.name} from SR Atliers` : 'SR Atliers fashion detail'}
            loading="lazy"
          />
          <span>OBJECTS OF EXPRESSION · SR ATLIERS</span>
        </div>
        <div className="home-story-copy">
          <span className="eyebrow">A LITTLE ABOUT US</span>
          <h2>Style is how you carry <em>yourself.</em></h2>
          <p>
            We believe getting dressed should feel personal. SR Atliers brings
            together expressive graphics and everyday pieces for people who
            would rather define their own style than follow somebody else's.
          </p>
          <Link className="editorial-text-link" to="/shop">Discover SR Atliers <ArrowUpRight size={17} /></Link>
          <div className="home-story-signature">SR <span>ATLIERS</span></div>
        </div>
      </section>

      <section className="home-signature-section container">
        <div className="home-signature-copy">
          <span className="eyebrow"><Sparkles size={13} /> THE SIGNATURE EDIT</span>
          <h2>Not made to blend in.</h2>
          <p>Distinctive graphics and everyday staples with a point of view. Find the design that feels unmistakably yours.</p>
          <Link className="btn primary" to="/shop">Discover the edit <ArrowRight size={16} /></Link>
        </div>
        <Link className="home-signature-image" to={editorialProduct ? `/product/${editorialProduct.slug}` : '/shop'}>
          {editorialProduct?.images?.[0] && <img src={editorialProduct.images[0]} alt={editorialProduct.name} loading="lazy" />}
          <span className="home-signature-index">THE SIGNATURE PIECE <MoveUpRight size={17} /></span>
        </Link>
      </section>

      <section className="home-lookbook">
        <img
          src="https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=2000&q=90"
          alt="Fashion lookbook editorial in a muted, natural setting"
          loading="lazy"
        />
        <div className="home-lookbook-overlay">
          <span className="eyebrow">THE SR ATLIERS LOOKBOOK</span>
          <h2>Less noise.<br /><em>More you.</em></h2>
          <Link to="/shop" className="btn light">Discover the look <ArrowRight size={16} /></Link>
        </div>
        <span className="home-lookbook-caption">A STUDY IN PERSONAL STYLE · VOL. 01</span>
      </section>

      <section className="home-values container">
        <div className="section-head home-section-head">
          <div><span className="eyebrow">THE WAY WE SEE IT</span><h2>Why SR Atliers<span className="heading-period">?</span></h2></div>
        </div>
        <div className="home-values-grid">
          <article><span>01</span><h3>Designed with intention</h3><p>Expressive details, without decoration for decoration's sake.</p></article>
          <article><span>02</span><h3>Everyday confidence</h3><p>Pieces that work with your wardrobe and your point of view.</p></article>
          <article><span>03</span><h3>Accessible expression</h3><p>Considered style that stays grounded in everyday life.</p></article>
          <article><span>04</span><h3>Made for your identity</h3><p>Your style is yours. Wear what feels like you.</p></article>
        </div>
      </section>

      <section className="home-drop">
        <div className="container home-drop-inner">
          <div className="home-drop-copy">
            <span className="eyebrow">A NOTE FROM THE STUDIO</span>
            <p className="home-drop-kicker">THE NEXT CHAPTER</p>
            <h2>Winter<br /><em>’26</em></h2>
            <p>New season, new perspective. Join the list to hear when the next SR Atliers edit arrives.</p>
            <a className="editorial-text-link" href="mailto:sratliers@gmail.com?subject=SR%20Atliers%20Winter%20%2726%20updates">Ask about the next drop <ArrowUpRight size={17} /></a>
          </div>
          <div className="home-drop-art">
            <span>COMING INTO FOCUS</span>
            <div className="home-drop-monogram">SR</div>
            <strong>ATLIERS</strong>
            <small>WINTER / 2026</small>
          </div>
        </div>
      </section>

      <section className="home-community container">
        <div className="home-community-head">
          <div><span className="eyebrow">OUT IN THE WORLD</span><h2>Wear it. Own it.<br /><em>Make it yours.</em></h2></div>
          <a href="https://www.instagram.com/" target="_blank" rel="noreferrer" className="editorial-text-link"><Instagram size={17} /> Follow along <ArrowUpRight size={17} /></a>
        </div>
        <div className="home-community-grid">
          <div><img src="https://images.unsplash.com/photo-1525507119028-ed4c629a60a3?auto=format&fit=crop&w=700&q=85" alt="Fashion detail from the SR Atliers moodboard" loading="lazy" /></div>
          <div><img src="https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=700&q=85" alt="Everyday style inspiration" loading="lazy" /></div>
          <div><img src="https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=700&q=85" alt="Editorial fashion styling" loading="lazy" /></div>
          <div className="home-community-tile"><Instagram size={24} /><span>YOUR STYLE.<br />YOUR STORY.</span><small>SR ATLIERS</small></div>
        </div>
        <p className="home-community-disclaimer">Follow us for collection updates and styling inspiration. Social imagery shown here is editorial inspiration, not customer-submitted content.</p>
      </section>

      <section className="newsletter home-newsletter">
        <div className="container newsletter-inner">
          <div>
            <span className="eyebrow">A MORE PERSONAL INBOX</span>
            <h2>Stay in the SR Atliers circle.</h2>
            <p>Be first to hear about new collections, limited drops and releases.</p>
          </div>
          <form onSubmit={(event) => event.preventDefault()}>
            <label className="sr-only" htmlFor="home-newsletter-email">Email address</label>
            <input id="home-newsletter-email" type="email" placeholder="Your email address" required />
            <button className="btn primary" type="submit">Stay in touch <ArrowRight size={16} /></button>
            <small>By subscribing, you agree to receive updates from SR Atliers.</small>
          </form>
        </div>
      </section>
    </main>
  );
}
