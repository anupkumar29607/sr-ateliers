import React from 'react';
import { SlidersHorizontal, X, Search, ArrowUpDown, RotateCcw, Check } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import ProductCard from '../components/ProductCard';

const CATEGORIES = ['All', 'Men', 'Women', 'Unisex'];
const SORT_OPTIONS = [
  { value: 'featured', label: 'Featured' },
  { value: 'new', label: 'Newest' },
  { value: 'low', label: 'Price: low to high' },
  { value: 'high', label: 'Price: high to low' },
];

function normalizeSort(value) {
  return SORT_OPTIONS.some((option) => option.value === value) ? value : 'featured';
}

function normalizeCategory(value) {
  return CATEGORIES.includes(value) ? value : 'All';
}

export default function Shop() {
  const { products } = useStore();
  const [params, setParams] = useSearchParams();
  const [query, setQuery] = React.useState(params.get('q') || '');
  const [sort, setSort] = React.useState(normalizeSort(params.get('sort')));
  const [category, setCategory] = React.useState(normalizeCategory(params.get('category')));
  const [filtersOpen, setFiltersOpen] = React.useState(false);

  React.useEffect(() => {
    setQuery(params.get('q') || '');
    setCategory(normalizeCategory(params.get('category')));
    setSort(normalizeSort(params.get('sort')));
  }, [params]);

  React.useEffect(() => {
    if (!filtersOpen) return undefined;
    const previousOverflow = document.body.style.overflow;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setFiltersOpen(false);
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [filtersOpen]);

  const filteredProducts = React.useMemo(() => {
    const searchTerm = query.trim().toLowerCase();

    let result = products.filter((product) => {
      const matchesCategory =
        category === 'All' ||
        String(product.category || '').toLowerCase() === category.toLowerCase();

      const searchableText = [
        product.name,
        product.description,
        product.details,
        product.category,
        product.subcategory,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();

      return matchesCategory && (!searchTerm || searchableText.includes(searchTerm));
    });

    if (sort === 'low') {
      result = [...result].sort((a, b) => Number(a.price || 0) - Number(b.price || 0));
    } else if (sort === 'high') {
      result = [...result].sort((a, b) => Number(b.price || 0) - Number(a.price || 0));
    } else if (sort === 'new') {
      result = [...result].reverse();
    }

    return result;
  }, [products, category, query, sort]);

  const updateUrl = (updates) => {
    const next = new URLSearchParams(params);
    Object.entries(updates).forEach(([key, value]) => {
      if (value === undefined || value === null || value === '') next.delete(key);
      else next.set(key, value);
    });
    setParams(next, { replace: true });
  };

  const applyCategory = (nextCategory) => {
    const safeCategory = normalizeCategory(nextCategory);
    setCategory(safeCategory);
    updateUrl({ category: safeCategory === 'All' ? undefined : safeCategory });
  };

  const applySort = (nextSort) => {
    const safeSort = normalizeSort(nextSort);
    setSort(safeSort);
    updateUrl({ sort: safeSort === 'featured' ? undefined : safeSort });
  };

  const applyQuery = (nextQuery) => {
    setQuery(nextQuery);
    updateUrl({ q: nextQuery.trim() || undefined });
  };

  const clearFilters = () => {
    setQuery('');
    setCategory('All');
    setSort('featured');
    setParams({}, { replace: true });
  };

  const activeFilterCount = (category !== 'All' ? 1 : 0) + (sort !== 'featured' ? 1 : 0);
  const hasActiveControls = Boolean(query.trim()) || activeFilterCount > 0;

  return (
    <main className="shop container shop-editorial shop-upgraded">
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <Link to="/">Home</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">Shop</span>
      </nav>

      <section className="shop-title shop-title-editorial">
        <div className="shop-title-copy">
          <span className="eyebrow">THE COLLECTION</span>
          <h1>{query.trim() ? <>Search results<span className="shop-heading-period">.</span></> : <>Shop all<br className="shop-mobile-title-break" /> products<span className="shop-heading-period">.</span></>}</h1>
          <p className="shop-result-count" aria-live="polite">
            {filteredProducts.length} {filteredProducts.length === 1 ? 'style' : 'styles'}
            {query.trim() && <> for <strong>“{query.trim()}”</strong></>}
          </p>
        </div>
        <button
          type="button"
          className="filter-btn shop-filter-trigger"
          onClick={() => setFiltersOpen(true)}
          aria-expanded={filtersOpen}
          aria-controls="shop-filter-panel"
        >
          <SlidersHorizontal size={17} />
          <span>Filters &amp; sort</span>
          {activeFilterCount > 0 && <span className="filter-count">{activeFilterCount}</span>}
        </button>
      </section>

      <section className="shop-toolbar shop-toolbar-upgraded" aria-label="Search and product controls">
        <label className="shop-search">
          <Search size={17} aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(event) => applyQuery(event.target.value)}
            placeholder="Search the collection"
            aria-label="Search products"
            autoComplete="off"
          />
          {query && (
            <button type="button" onClick={() => applyQuery('')} aria-label="Clear search" className="shop-search-clear">
              <X size={15} />
            </button>
          )}
        </label>
        <label className="shop-sort-inline">
          <ArrowUpDown size={15} aria-hidden="true" />
          <span className="sr-only">Sort products</span>
          <select value={sort} onChange={(event) => applySort(event.target.value)}>
            {SORT_OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
          </select>
        </label>
      </section>

      <div className="shop-category-tabs" role="group" aria-label="Filter by category">
        {CATEGORIES.map((item) => (
          <button type="button" key={item} className={category === item ? 'active' : ''} onClick={() => applyCategory(item)} aria-pressed={category === item}>
            {category === item && <Check size={13} aria-hidden="true" />}
            {item}
          </button>
        ))}
      </div>

      {hasActiveControls && (
        <div className="shop-active-filters">
          <span>ACTIVE</span>
          {query.trim() && <button type="button" onClick={() => applyQuery('')}>“{query.trim()}” <X size={12} /></button>}
          {category !== 'All' && <button type="button" onClick={() => applyCategory('All')}>{category} <X size={12} /></button>}
          {sort !== 'featured' && <button type="button" onClick={() => applySort('featured')}>{SORT_OPTIONS.find((option) => option.value === sort)?.label} <X size={12} /></button>}
          <button type="button" className="shop-reset-link" onClick={clearFilters}>Clear all</button>
        </div>
      )}

      {filtersOpen && (
        <div className="shop-filter-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setFiltersOpen(false); }}>
          <section className="shop-filter-panel" id="shop-filter-panel" role="dialog" aria-modal="true" aria-labelledby="shop-filter-title">
            <div className="shop-filter-panel-head">
              <div><span className="eyebrow">REFINE YOUR EDIT</span><h2 id="shop-filter-title">Filters &amp; sort</h2></div>
              <button type="button" className="shop-filter-close" onClick={() => setFiltersOpen(false)} aria-label="Close filters"><X size={20} /></button>
            </div>
            <div className="shop-filter-group">
              <h3>Category</h3>
              <div className="shop-filter-options">
                {CATEGORIES.map((item) => (
                  <button type="button" key={item} className={category === item ? 'active' : ''} onClick={() => applyCategory(item)} aria-pressed={category === item}>
                    {category === item && <Check size={14} />}{item}
                  </button>
                ))}
              </div>
            </div>
            <label className="shop-filter-sort">
              <span>Sort by</span>
              <select value={sort} onChange={(event) => applySort(event.target.value)}>
                {SORT_OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
              </select>
            </label>
            <div className="shop-filter-panel-actions">
              <button type="button" className="shop-clear-filters" onClick={clearFilters}><RotateCcw size={15} /> Clear all</button>
              <button type="button" className="btn primary" onClick={() => setFiltersOpen(false)}>
                Show {filteredProducts.length} {filteredProducts.length === 1 ? 'style' : 'styles'} <ArrowUpDown size={14} />
              </button>
            </div>
          </section>
        </div>
      )}

      {filteredProducts.length > 0 ? (
        <section className="shop-results" aria-label="Products">
          <div className="shop-results-heading"><span>{category === 'All' ? 'ALL PIECES' : category.toUpperCase()}</span><span>{filteredProducts.length} RESULTS</span></div>
          <div className="product-grid">{filteredProducts.map((product) => <ProductCard key={product.id} product={product} />)}</div>
        </section>
      ) : (
        <section className="empty shop-empty shop-empty-upgraded">
          <span className="eyebrow">NO MATCHES THIS TIME</span>
          <h2>Nothing in this edit.</h2>
          <p>Try another search term or clear your filters to explore the full collection.</p>
          <button type="button" className="btn primary" onClick={clearFilters}>Clear filters <RotateCcw size={14} /></button>
        </section>
      )}
    </main>
  );
}
