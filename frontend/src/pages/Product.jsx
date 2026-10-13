import React from 'react';

import {

  Heart,

  Minus,

  Plus,

  ShoppingBag,

  Star,

  Truck,

  RotateCcw,

  ShieldCheck,

  Ruler,

  ChevronLeft,

  ChevronRight,

} from 'lucide-react';

import { Link, useParams } from 'react-router-dom';

import { useStore } from '../context/StoreContext';

import ProductCard from '../components/ProductCard';



export default function Product() {

  const { slug } = useParams();

  const { products, addToCart, wishlist, toggleWishlist } = useStore();



  const product = products.find((item) => item.slug === slug);

  const sizes = Array.isArray(product?.sizes) ? product.sizes : [];

  const images = Array.isArray(product?.images)

    ? product.images.filter(Boolean)

    : [];



  const [selectedSize, setSelectedSize] = React.useState('');

  const [quantity, setQuantity] = React.useState(1);

  const [activeImage, setActiveImage] = React.useState(0);

  const [sizeGuideOpen, setSizeGuideOpen] = React.useState(false);



  React.useEffect(() => {

    setSelectedSize(sizes[0] || '');

    setQuantity(1);

    setActiveImage(0);

    setSizeGuideOpen(false);

  }, [slug, product?.id]);



  if (!product) {

    return (

      <main className="empty container product-not-found">

        <span className="eyebrow">SR ATLIERS / PRODUCT</span>

        <h1>We couldn&apos;t find this piece.</h1>

        <p>The product may have moved or is no longer available.</p>

        <Link className="btn primary" to="/shop">Back to shop</Link>

      </main>

    );

  }



  const liked = wishlist.includes(String(product.id));

  const price = Number(product.price) || 0;

  const compareAtPrice = Number(product.compareAtPrice) || 0;

  const hasDiscount = compareAtPrice > price;

  const discount = hasDiscount

    ? Math.round((1 - price / compareAtPrice) * 100)

    : 0;

  const stock = Number(product.stock);

  const isOutOfStock = Number.isFinite(stock) && stock <= 0;

  const maxQuantity = Number.isFinite(stock) && stock > 0 ? stock : 99;

  const currentImage = images[activeImage] || images[0];



  const handleAddToCart = () => {

    if (isOutOfStock) {

      window.alert('This item is currently out of stock.');

      return;

    }

    if (sizes.length > 0 && !selectedSize) {

      window.alert('Please select a size first.');

      return;

    }

    addToCart(product, selectedSize || undefined, quantity);

  };



  const changeImage = (direction) => {

    if (images.length < 2) return;

    setActiveImage((current) => (current + direction + images.length) % images.length);

  };



  return (

    <main className="product-page container product-page-editorial">

      <nav className="breadcrumbs" aria-label="Breadcrumb">

        <Link to="/">Home</Link>

        <span aria-hidden="true">/</span>

        <Link to="/shop">Shop</Link>

        <span aria-hidden="true">/</span>

        <span aria-current="page">{product.name}</span>

      </nav>



      <section className="product-detail" aria-label={`${product.name} details`}>

        <div className="gallery product-gallery-editorial">

          <div

            className="product-image-stage"

            style={{

              position: 'relative',

              width: '100%',

              aspectRatio: '4 / 5',

              overflow: 'hidden',

              background: 'var(--soft, #eeeae3)',

            }}

          >

            {currentImage ? (

              <img

                className="product-main-image"

                src={currentImage}

                alt={product.name}

                fetchPriority="high"

                style={{

                  display: 'block',

                  width: '100%',

                  height: '100%',

                  objectFit: 'contain',

                  objectPosition: 'center',

                }}

              />

            ) : (

              <div

                className="product-image-placeholder"

                role="img"

                aria-label="Product image unavailable"

                style={{

                  display: 'grid',

                  placeItems: 'center',

                  width: '100%',

                  height: '100%',

                }}

              >

                SR ATLIERS

              </div>

            )}



            {images.length > 1 && (

              <>

                <button

                  type="button"

                  className="gallery-arrow gallery-arrow-prev"

                  onClick={() => changeImage(-1)}

                  aria-label="Previous product image"

                >

                  <ChevronLeft size={20} />

                </button>

                <button

                  type="button"

                  className="gallery-arrow gallery-arrow-next"

                  onClick={() => changeImage(1)}

                  aria-label="Next product image"

                >

                  <ChevronRight size={20} />

                </button>

                <span className="gallery-count">

                  {activeImage + 1} / {images.length}

                </span>

              </>

            )}



            <button

              type="button"

              className={`product-gallery-wishlist ${liked ? 'liked' : ''}`}

              onClick={() => toggleWishlist(product.id)}

              aria-label={liked ? 'Remove from wishlist' : 'Add to wishlist'}

              aria-pressed={liked}

              style={{

                position: 'absolute',

                top: '12px',

                right: '12px',

                zIndex: 3,

                display: 'grid',

                placeItems: 'center',

                width: '40px',

                height: '40px',

                padding: 0,

                border: '1px solid rgba(35, 34, 31, .18)',

                borderRadius: '50%',

                background: 'var(--paper, #f8f6f1)',

                color: 'var(--ink, #24231f)',

                cursor: 'pointer',

              }}

            >

              <Heart size={19} fill={liked ? 'currentColor' : 'none'} />

            </button>

          </div>



          {images.length > 1 && (

            <div className="product-thumbnails" aria-label="Choose product image">

              {images.map((image, index) => (

                <button

                  type="button"

                  key={`${image}-${index}`}

                  className={`product-thumbnail ${activeImage === index ? 'active' : ''}`}

                  onClick={() => setActiveImage(index)}

                  aria-label={`View product image ${index + 1}`}

                  aria-pressed={activeImage === index}

                >

                  <img src={image} alt="" loading="lazy" />

                </button>

              ))}

            </div>

          )}

        </div>



        <div className="detail-copy product-detail-editorial">

          <div className="product-detail-kicker">

            <span className="eyebrow">

              {[product.category, product.subcategory].filter(Boolean).join(' · ')}

            </span>

            {Number.isFinite(stock) && stock > 0 && stock <= 4 && (

              <span className="product-stock-note">Only {stock} left</span>

            )}

            {isOutOfStock && (

              <span className="product-stock-note">Currently sold out</span>

            )}

          </div>



          <h1>{product.name}</h1>



          <div className="detail-rating" aria-label="Rated 4.8 out of 5">

            <span><Star size={15} fill="currentColor" /> 4.8</span>

            <span className="rating-separator" aria-hidden="true">·</span>

            <span className="review-count">Customer favourite</span>

          </div>



          <div className="detail-price">

            <strong>₹{price.toLocaleString('en-IN')}</strong>

            {hasDiscount && (

              <>

                <del>₹{compareAtPrice.toLocaleString('en-IN')}</del>

                <b>{discount}% OFF</b>

              </>

            )}

          </div>



          <p className="lead product-description">

            {product.description || 'Thoughtfully selected for everyday wear.'}

          </p>



          <div className="product-detail-rule" />



          {sizes.length > 0 && (

            <div className="product-size-section">

              <div className="size-label">

                <b>Choose your size</b>

                <button

                  type="button"

                  className="size-guide-trigger"

                  onClick={() => setSizeGuideOpen((open) => !open)}

                  aria-expanded={sizeGuideOpen}

                >

                  <Ruler size={14} /> Size guide

                </button>

              </div>



              <div className="sizes" role="group" aria-label="Available sizes">

                {sizes.map((size) => (

                  <button

                    type="button"

                    key={size}

                    className={selectedSize === size ? 'active' : ''}

                    onClick={() => setSelectedSize(size)}

                    aria-pressed={selectedSize === size}

                    disabled={isOutOfStock}

                  >

                    {size}

                  </button>

                ))}

              </div>



              {sizeGuideOpen && (
                <div
                  className="size-guide-panel"
                  id="product-size-guide"
                  role="region"
                  aria-label="Indian clothing size guide"
                  style={{
                    marginTop: '16px',
                    padding: '20px',
                    border: '1px solid var(--line, #d7d2ca)',
                    background: 'var(--paper, #f8f6f1)',
                    color: 'var(--ink, #24231f)',
                    overflowX: 'auto',
                  }}
                >
                  <div
                    className="size-guide-heading"
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '12px',
                      marginBottom: '12px',
                    }}
                  >
                    <div>
                      <span className="eyebrow">SR ATLIERS / FIT NOTES</span>
                      <h3 style={{ margin: '5px 0 0', fontSize: '1.2rem' }}>
                        Indian clothing size guide
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSizeGuideOpen(false)}
                      aria-label="Close size guide"
                      style={{
                        border: '1px solid var(--line, #d7d2ca)',
                        background: 'transparent',
                        padding: '8px 10px',
                        cursor: 'pointer',
                        flexShrink: 0,
                      }}
                    >
                      Close
                    </button>
                  </div>

                  <p style={{ margin: '0 0 14px', lineHeight: 1.7 }}>
                    These are indicative Indian-market <strong>body measurements</strong>,
                    not measurements of the garment. Compare your measurements with the
                    table and choose only from the sizes available for this product:
                    {' '}<strong>{sizes.join(', ')}</strong>.
                  </p>

                  <h4 style={{ margin: '18px 0 8px' }}>Men's / unisex clothing</h4>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '.88rem', minWidth: '440px' }}>
                    <thead>
                      <tr>
                        {['Size', 'Chest (cm)', 'Waist (cm)', 'Hip (cm)'].map((heading) => (
                          <th key={heading} scope="col" style={{ textAlign: 'left', padding: '9px 8px', borderBottom: '1px solid var(--line, #d7d2ca)' }}>{heading}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {[
                        ['XS', '80–88', '67–75', '79–87'],
                        ['S', '88–96', '75–83', '87–95'],
                        ['M', '96–104', '83–91', '95–103'],
                        ['L', '104–113', '91–100', '103–111'],
                        ['XL', '113–124', '100–111', '111–119'],
                        ['XXL', '124–136', '111–123', '119–128'],
                      ].map((row) => (
                        <tr key={row[0]}>
                          {row.map((value, index) => (
                            <td key={`${row[0]}-${index}`} style={{ padding: '9px 8px', borderBottom: '1px solid var(--line, #d7d2ca)' }}>{value}</td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>

                  <h4 style={{ margin: '22px 0 8px' }}>Women's clothing</h4>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '.88rem', minWidth: '440px' }}>
                    <thead>
                      <tr>
                        {['Size', 'Bust (cm)', 'Waist (cm)', 'Hip (cm)'].map((heading) => (
                          <th key={heading} scope="col" style={{ textAlign: 'left', padding: '9px 8px', borderBottom: '1px solid var(--line, #d7d2ca)' }}>{heading}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {[
                        ['XS', '75–82', '58–65', '82–89'],
                        ['S', '82–89', '65–72', '89–96'],
                        ['M', '89–96', '72–79', '96–103'],
                        ['L', '96–104', '79–87', '103–111'],
                        ['XL', '104–114', '87–96', '111–119'],
                        ['XXL', '114–124', '96–107', '119–127'],
                      ].map((row) => (
                        <tr key={row[0]}>
                          {row.map((value, index) => (
                            <td key={`${row[0]}-${index}`} style={{ padding: '9px 8px', borderBottom: '1px solid var(--line, #d7d2ca)' }}>{value}</td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>

                  <div style={{ marginTop: '16px', lineHeight: 1.7 }}>
                    <strong>How to measure</strong>
                    <ul style={{ paddingLeft: '20px', margin: '8px 0 12px' }}>
                      <li>Chest / bust: measure around the fullest part, keeping the tape level.</li>
                      <li>Waist: measure around your natural waist without pulling the tape tight.</li>
                      <li>Hip: measure around the fullest part of your hips.</li>
                    </ul>
                    <p style={{ margin: '0 0 10px' }}>
                      If you fall between sizes, consider the larger size for a more relaxed fit.
                      Fit varies by product, fabric and cut.
                    </p>
                  </div>

                  <p
                    className="size-guide-note"
                    style={{
                      margin: 0,
                      paddingTop: '12px',
                      borderTop: '1px solid var(--line, #d7d2ca)',
                      fontSize: '.88rem',
                      lineHeight: 1.65,
                    }}
                  >
                    <strong>Important:</strong> Indian sizing is not identical across brands,
                    and this general chart may not match every product in our catalogue.
                    Product-specific garment measurements have not been verified. For sizing
                    help, email <a href="mailto:sratliers@gmail.com">sratliers@gmail.com</a>.
                  </p>
                </div>
              )}

            </div>

          )}



          <div

            className="product-purchase-controls"

            style={{

              display: 'grid',

              gridTemplateColumns: 'auto minmax(0, 1fr) auto',

              alignItems: 'stretch',

              gap: '8px',

              marginTop: '22px',

            }}

          >

            <div

              className="qty product-quantity"

              aria-label="Quantity selector"

              style={{

                display: 'flex',

                alignItems: 'center',

                justifyContent: 'center',

                gap: '10px',

                width: 'auto',

                minWidth: '96px',

                minHeight: '48px',

                border: '1px solid var(--line, #d7d2ca)',

                background: 'transparent',

              }}

            >

              <button

                type="button"

                onClick={() => setQuantity((current) => Math.max(1, current - 1))}

                disabled={quantity <= 1 || isOutOfStock}

                aria-label="Decrease quantity"

              >

                <Minus size={15} />

              </button>

              <span aria-live="polite">{quantity}</span>

              <button

                type="button"

                onClick={() => setQuantity((current) => Math.min(maxQuantity, current + 1))}

                disabled={quantity >= maxQuantity || isOutOfStock}

                aria-label="Increase quantity"

              >

                <Plus size={15} />

              </button>

            </div>



            <button

              type="button"

              className="btn primary grow product-add-button"

              onClick={handleAddToCart}

              disabled={isOutOfStock}

              style={{

                display: 'flex',

                alignItems: 'center',

                justifyContent: 'center',

                gap: '9px',

                minWidth: 0,

                minHeight: '48px',

                padding: '12px 10px',

              }}

            >

              <ShoppingBag size={17} />

              <span>{isOutOfStock ? 'Out of stock' : 'Add to bag'}</span>

            </button>



            <button

              type="button"

              className={`icon-btn product-wishlist-button ${liked ? 'liked' : ''}`}

              onClick={() => toggleWishlist(product.id)}

              aria-label={liked ? 'Remove from wishlist' : 'Add to wishlist'}

              aria-pressed={liked}

              style={{

                display: 'grid',

                placeItems: 'center',

                width: '48px',

                minHeight: '48px',

                padding: 0,

              }}

            >

              <Heart size={19} fill={liked ? 'currentColor' : 'none'} />

            </button>

          </div>



          <p className="product-checkout-note">

            Taxes and delivery options are calculated at checkout.

          </p>



          <div className="delivery-box product-service-points">

            <div>

              <Truck size={20} />

              <span>

                <b>Delivery information</b>

                <small>Free delivery on orders above ₹2,499</small>

              </span>

            </div>

            <div>

              <RotateCcw size={20} />

              <span>

                <b>7-day returns</b>

                <small>Subject to the store return policy</small>

              </span>

            </div>

            <div>

              <ShieldCheck size={20} />

              <span>

                <b>Secure checkout</b>

                <small>Your order details are handled securely</small>

              </span>

            </div>

          </div>



          <div className="product-accordions">

            <details>

              <summary>Product details</summary>

              <p>{product.details || product.description || 'Product details will be updated soon.'}</p>

              {product.category && <p><strong>Category:</strong> {product.category}</p>}

              {product.subcategory && <p><strong>Collection:</strong> {product.subcategory}</p>}

            </details>

            <details>

              <summary>Care &amp; shipping</summary>

              <p>

                Follow the care instructions on the garment label. Delivery estimates

                and available shipping options are shown at checkout.

              </p>

            </details>

            <details>

              <summary>Returns &amp; support</summary>

              <p>

                Returns are subject to the store&apos;s applicable return policy. For

                help with sizing or an order, contact{' '}

                <a href="mailto:sratliers@gmail.com">sratliers@gmail.com</a>.

              </p>

            </details>

          </div>

        </div>

      </section>



      <section className="section product-recommendations">

        <div className="section-head">

          <div>

            <span className="eyebrow">THE REST OF THE EDIT</span>

            <h2>You may also like</h2>

          </div>

          <Link to="/shop">View all <span aria-hidden="true">→</span></Link>

        </div>

        <div className="product-grid">

          {products

            .filter((item) => item.id !== product.id)

            .slice(0, 4)

            .map((item) => (

              <ProductCard key={item.id} product={item} />

            ))}

        </div>

      </section>

    </main>

  );

}
