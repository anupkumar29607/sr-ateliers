import React from 'react';
import { Heart, Search, ShoppingBag, UserRound, Menu, X, ArrowUpRight, ArrowRight, Clock3, Sparkles } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useStore } from '../context/StoreContext';

const RECENT_SEARCHES_KEY = 'sr-atliers-recent-searches';
const MAX_RECENT_SEARCHES = 4;

function readRecentSearches() {
  try {
    const value = JSON.parse(window.localStorage.getItem(RECENT_SEARCHES_KEY) || '[]');
    return Array.isArray(value) ? value.filter((item) => typeof item === 'string').slice(0, MAX_RECENT_SEARCHES) : [];
  } catch {
    return [];
  }
}

export default function Header() {
  const { totals, wishlist, user } = useStore();
  const [menuOpen, setMenuOpen] = React.useState(false);
  const [searchOpen, setSearchOpen] = React.useState(false);
  const [search, setSearch] = React.useState('');
  const [recentSearches, setRecentSearches] = React.useState(readRecentSearches);
  const navigate = useNavigate();
  const searchRef = React.useRef(null);

  React.useEffect(() => {
    if (searchOpen) searchRef.current?.focus();
  }, [searchOpen]);

  React.useEffect(() => {
    const closeOnEscape = (event) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
        setSearchOpen(false);
      }
    };
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, []);

  const saveRecentSearch = (query) => {
    if (!query) return;
    const next = [query, ...recentSearches.filter((item) => item.toLowerCase() !== query.toLowerCase())].slice(0, MAX_RECENT_SEARCHES);
    setRecentSearches(next);
    try {
      window.localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(next));
    } catch {
      // Search still works if browser storage is unavailable.
    }
  };

  const submitSearch = (event) => {
    event.preventDefault();
    const query = search.trim();
    if (query) saveRecentSearch(query);
    navigate(query ? `/shop?q=${encodeURIComponent(query)}` : '/shop');
    setSearchOpen(false);
    setMenuOpen(false);
  };

  const chooseSearch = (query) => {
    setSearch(query);
    saveRecentSearch(query);
    navigate(`/shop?q=${encodeURIComponent(query)}`);
    setSearchOpen(false);
    setMenuOpen(false);
  };

  const clearRecentSearches = () => {
    setRecentSearches([]);
    try {
      window.localStorage.removeItem(RECENT_SEARCHES_KEY);
    } catch {
      // Ignore storage restrictions.
    }
  };

  const closeMenu = () => setMenuOpen(false);

  return (
    <>
      <style>{`
        .sr-header { position:sticky; top:0; z-index:100; background:rgba(249,247,242,.97); color:#20201c; border-bottom:1px solid #e5e0d7; backdrop-filter:blur(16px); }
        .sr-announcement { min-height:29px; padding:6px 16px; display:flex; align-items:center; justify-content:center; background:#20201c; color:#f9f7f2; font-size:9px; letter-spacing:.16em; text-transform:uppercase; text-align:center; }
        .sr-nav-wrap { width:min(1500px,calc(100% - 64px)); margin:0 auto; }
        .sr-nav { min-height:88px; display:grid; grid-template-columns:170px minmax(0,1fr) 180px; align-items:center; gap:24px; }
        .sr-logo { width:150px; height:82px; display:flex; align-items:center; justify-content:flex-start; overflow:visible; flex-shrink:0; }
        .sr-logo img { display:block; width:100%; height:100%; object-fit:contain; object-position:left center; transform:none; }
        .sr-nav-links { display:flex; align-items:center; justify-content:center; gap:clamp(15px,2.4vw,36px); }
        .sr-nav-links a { position:relative; padding:12px 0; color:#393831; text-decoration:none; font-size:10px; letter-spacing:.13em; text-transform:uppercase; white-space:nowrap; }
        .sr-nav-links a:after { content:''; position:absolute; left:0; bottom:6px; width:100%; height:1px; background:#393831; transform:scaleX(0); transform-origin:right; transition:transform .25s ease; }
        .sr-nav-links a:hover:after,.sr-nav-links a:focus-visible:after { transform:scaleX(1); transform-origin:left; }
        .sr-actions { display:flex; justify-content:flex-end; align-items:center; gap:17px; }
        .sr-icon-link,.sr-icon-button { position:relative; display:inline-flex; align-items:center; justify-content:center; width:28px; height:34px; padding:0; border:0; background:transparent; color:inherit; cursor:pointer; text-decoration:none; }
        .sr-icon-link svg,.sr-icon-button svg { width:18px; height:18px; stroke-width:1.5; }
        .sr-count { position:absolute; top:-1px; right:-6px; min-width:14px; height:14px; padding:0 3px; display:flex; align-items:center; justify-content:center; border-radius:50%; background:#20201c; color:#fffefa; font-size:8px; line-height:1; }
        .sr-search-row { padding:0 0 16px; animation:sr-search-in .2s ease both; }
        .sr-search-form { max-width:620px; margin:0 auto; display:flex; align-items:center; gap:12px; border-bottom:1px solid #a8a397; padding:10px 0; }
        .sr-search-form>svg { flex-shrink:0; width:17px; }
        .sr-search-form input { flex:1; min-width:0; border:0; outline:0; background:transparent; color:inherit; font:inherit; font-size:13px; }
        .sr-search-form input::placeholder { color:#827e73; }
        .sr-search-form button { border:0; background:transparent; color:inherit; font-size:10px; letter-spacing:.12em; text-transform:uppercase; cursor:pointer; }
        .sr-search-form button:focus-visible,.sr-search-form input:focus-visible { outline:2px solid #827e73; outline-offset:4px; }
        .sr-search-suggestions { max-width:620px; margin:0 auto; padding:12px 0 2px; }
        .sr-search-suggestion-heading { display:flex; align-items:center; justify-content:space-between; gap:12px; margin-bottom:8px; color:#777267; font-size:9px; letter-spacing:.14em; text-transform:uppercase; }
        .sr-search-clear { border:0; padding:4px 0; background:transparent; color:#777267; font-size:10px; cursor:pointer; }
        .sr-search-chips { display:flex; flex-wrap:wrap; gap:7px; }
        .sr-search-chip { display:inline-flex; align-items:center; gap:7px; min-height:30px; padding:6px 10px; border:1px solid #e5e0d7; background:transparent; color:#393831; font:inherit; font-size:11px; cursor:pointer; }
        .sr-search-chip:hover { border-color:#20201c; }
        .sr-search-chip svg { width:12px; height:12px; color:#827e73; }
        .sr-search-popular { display:flex; flex-wrap:wrap; align-items:center; gap:7px; margin-top:12px; color:#777267; font-size:9px; }
        .sr-search-popular button { border:0; padding:4px 0; background:transparent; color:#393831; font:inherit; font-size:10px; text-decoration:underline; text-underline-offset:3px; cursor:pointer; }
        .sr-mobile-toggle,.sr-mobile-menu { display:none; }
        @keyframes sr-search-in { from {opacity:0;transform:translateY(-5px)} to {opacity:1;transform:translateY(0)} }
        @media(max-width:1050px) { .sr-nav-wrap{width:calc(100% - 40px)} .sr-nav{grid-template-columns:145px minmax(0,1fr) 155px;gap:12px} .sr-nav-links{gap:15px} .sr-nav-links a{font-size:9px;letter-spacing:.09em} .sr-actions{gap:12px} .sr-logo{width:132px;height:76px} .sr-search-suggestions,.sr-search-form{max-width:560px} }
        @media(max-width:780px) {
          .sr-announcement{min-height:27px;font-size:8px;letter-spacing:.11em}
          .sr-nav-wrap{width:calc(100% - 32px)}
          .sr-nav{min-height:76px;display:flex;justify-content:space-between;gap:10px}
          .sr-logo{width:116px;height:68px}
          .sr-nav-links{display:none}
          .sr-actions{gap:12px}
          .sr-actions .sr-account-link{display:none}
          .sr-mobile-toggle{display:inline-flex}
          .sr-search-row{padding:0 0 12px}
          .sr-search-form,.sr-search-suggestions{max-width:none}
          .sr-search-suggestions{padding-top:10px}
          .sr-search-popular{margin-top:10px}
          .sr-mobile-menu{display:block;border-top:1px solid #e5e0d7;padding:10px 16px 22px;background:#f9f7f2;animation:sr-search-in .2s ease both}
          .sr-mobile-menu-inner{display:grid;grid-template-columns:1fr 1fr;gap:0 24px}
          .sr-mobile-menu a{display:flex;align-items:center;justify-content:space-between;padding:16px 0;border-bottom:1px solid #e5e0d7;color:#292923;text-decoration:none;font-size:11px;letter-spacing:.12em;text-transform:uppercase}
          .sr-mobile-menu a svg{width:13px;height:13px;color:#888477}
        }
        @media(max-width:380px) { .sr-actions{gap:8px} .sr-nav-wrap{width:calc(100% - 24px)} .sr-logo{width:104px;height:62px} .sr-search-chip{font-size:10px} }
        @media(prefers-reduced-motion:reduce) { .sr-nav-links a:after,.sr-mobile-menu,.sr-search-row{animation:none;transition:none} }
      `}</style>

      <header className="sr-header">
        <div className="sr-announcement"><span>Considered style. Everyday expression.</span></div>
        <div className="sr-nav-wrap">
          <nav className="sr-nav" aria-label="Main navigation">
            <Link className="sr-logo" to="/" aria-label="SR Atliers home" onClick={closeMenu}>
              <img src="/logo.jpeg" alt="SR Atliers" />
            </Link>
            <div className="sr-nav-links">
              <Link to="/" onClick={closeMenu}>Home</Link>
              <Link to="/shop?sort=newest" onClick={closeMenu}>New Arrivals</Link>
              <Link to="/shop?category=Women" onClick={closeMenu}>Women</Link>
              <Link to="/shop?category=Men" onClick={closeMenu}>Men</Link>
              <Link to="/shop" onClick={closeMenu}>Collections</Link>
              <Link to="/#brand-story" onClick={closeMenu}>About</Link>
            </div>
            <div className="sr-actions" aria-label="Store actions">
              <button className="sr-icon-button" type="button" aria-label={searchOpen?'Close search':'Open search'} aria-expanded={searchOpen} aria-controls="sr-search-panel" onClick={() => {setSearchOpen((open)=>!open);setMenuOpen(false);}}>
                {searchOpen?<X/>:<Search/>}
              </button>
              <Link className="sr-icon-link sr-account-link" to={user?'/account':'/login'} aria-label="Account"><UserRound/></Link>
              <Link className="sr-icon-link" to="/wishlist" aria-label={`Wishlist, ${wishlist.length} items`}><Heart/>{wishlist.length>0&&<span className="sr-count">{wishlist.length}</span>}</Link>
              <Link className="sr-icon-link" to="/cart" aria-label={`Cart, ${totals.count} items`}><ShoppingBag/>{totals.count>0&&<span className="sr-count">{totals.count}</span>}</Link>
              <button className="sr-icon-button sr-mobile-toggle" type="button" aria-label={menuOpen?'Close menu':'Open menu'} aria-expanded={menuOpen} onClick={()=>{setMenuOpen((open)=>!open);setSearchOpen(false);}}>
                {menuOpen?<X/>:<Menu/>}
              </button>
            </div>
          </nav>

          {searchOpen&&(
            <div className="sr-search-row" id="sr-search-panel">
              <form className="sr-search-form" onSubmit={submitSearch} role="search">
                <Search aria-hidden="true"/>
                <input ref={searchRef} value={search} onChange={(event)=>setSearch(event.target.value)} placeholder="Search the collection" aria-label="Search products" autoComplete="off"/>
                {search&&<button type="button" onClick={()=>{setSearch('');searchRef.current?.focus();}}>Clear</button>}
                <button type="submit">Search</button>
              </form>
              <div className="sr-search-suggestions">
                {recentSearches.length>0?(
                  <>
                    <div className="sr-search-suggestion-heading"><span>Recent searches</span><button className="sr-search-clear" type="button" onClick={clearRecentSearches}>Clear history</button></div>
                    <div className="sr-search-chips">{recentSearches.map((query)=><button className="sr-search-chip" type="button" key={query} onClick={()=>chooseSearch(query)}><Clock3 aria-hidden="true"/>{query}</button>)}</div>
                  </>
                ):(
                  <>
                    <div className="sr-search-suggestion-heading"><span><Sparkles size={12}/> Explore the collection</span></div>
                    <div className="sr-search-chips">{['Graphic tee','Oversized','Unisex','Women'].map((query)=><button className="sr-search-chip" type="button" key={query} onClick={()=>chooseSearch(query)}>{query}<ArrowUpRight aria-hidden="true"/></button>)}</div>
                  </>
                )}
                <div className="sr-search-popular"><span>Need inspiration?</span><button type="button" onClick={()=>chooseSearch('graphic')}>Graphic essentials</button><button type="button" onClick={()=>chooseSearch('oversized')}>Everyday silhouettes</button></div>
              </div>
            </div>
          )}
        </div>
        {menuOpen&&(
          <div className="sr-mobile-menu"><div className="sr-mobile-menu-inner">
            <Link to="/" onClick={closeMenu}>Home <ArrowUpRight/></Link>
            <Link to="/shop?sort=newest" onClick={closeMenu}>New Arrivals <ArrowUpRight/></Link>
            <Link to="/shop?category=Women" onClick={closeMenu}>Women <ArrowUpRight/></Link>
            <Link to="/shop?category=Men" onClick={closeMenu}>Men <ArrowUpRight/></Link>
            <Link to="/shop" onClick={closeMenu}>Collections <ArrowUpRight/></Link>
            <Link to="/#brand-story" onClick={closeMenu}>About <ArrowUpRight/></Link>
            <Link to={user?'/account':'/login'} onClick={closeMenu}>Account <ArrowUpRight/></Link>
            <Link to="/wishlist" onClick={closeMenu}>Wishlist <ArrowUpRight/></Link>
          </div></div>
        )}
      </header>
    </>
  );
}
