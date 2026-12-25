import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import ProductCard from '../components/ProductCard';
import PageMeta from '../components/PageMeta';

export default function ShopPage() {
  const { products, categories, loading } = useStore();
  const [searchParams, setSearchParams] = useSearchParams();

  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [selectedBrand, setSelectedBrand] = useState(searchParams.get('brand') || 'all');
  const [priceRange, setPriceRange] = useState('all');
  const [stockFilter, setStockFilter] = useState('all');
  const [onlyNew, setOnlyNew] = useState(searchParams.get('filter') === 'new');
  const [sortBy, setSortBy] = useState(searchParams.get('sort') || 'newest');
  const [filtersOpen, setFiltersOpen] = useState(false);

  const selectedCategory = searchParams.get('category') || 'all';

  const brands = useMemo(() => {
    const set = new Set(products.map((p) => p.brand).filter(Boolean));
    return Array.from(set).sort();
  }, [products]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products
      .filter((p) => {
        if (selectedCategory !== 'all' && p.category !== selectedCategory) return false;
        if (selectedBrand !== 'all' && p.brand !== selectedBrand) return false;
        if (onlyNew && !p.isNewArrival) return false;
        const stock = Number(p.stock || 0);
        if (stockFilter === 'in' && stock <= 0) return false;
        if (stockFilter === 'out' && stock > 0) return false;

        const price = Number(p.priceInr || 0);
        if (priceRange === 'under-500' && price >= 500) return false;
        if (priceRange === '500-1500' && (price < 500 || price > 1500)) return false;
        if (priceRange === '1500-3000' && (price < 1500 || price > 3000)) return false;
        if (priceRange === 'over-3000' && price <= 3000) return false;

        if (q) {
          const hay = `${p.name} ${p.brand} ${p.category} ${p.scale} ${p.description}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'price-asc') return Number(a.priceInr) - Number(b.priceInr);
        if (sortBy === 'price-desc') return Number(b.priceInr) - Number(a.priceInr);
        if (sortBy === 'popular') return (b.isBestSeller ? 1 : 0) - (a.isBestSeller ? 1 : 0);
        if (sortBy === 'name') return String(a.name).localeCompare(String(b.name));
        return String(b.createdAt || '').localeCompare(String(a.createdAt || ''));
      });
  }, [products, selectedCategory, selectedBrand, onlyNew, stockFilter, priceRange, query, sortBy]);

  function setCategory(slug) {
    const next = new URLSearchParams(searchParams);
    if (slug === 'all') next.delete('category');
    else next.set('category', slug);
    setSearchParams(next);
  }

  function clearFilters() {
    setQuery('');
    setSelectedBrand('all');
    setPriceRange('all');
    setStockFilter('all');
    setOnlyNew(false);
    setSortBy('newest');
    setSearchParams({});
  }

  const activeCategoryName =
    categories.find((c) => c.slug === selectedCategory)?.name || 'All Die-Cast Models';

  const priceLabels = {
    'under-500': 'Under ₹500',
    '500-1500': '₹500 – ₹1,500',
    '1500-3000': '₹1,500 – ₹3,000',
    'over-3000': 'Above ₹3,000',
  };

  const activeFilterCount =
    (selectedCategory !== 'all' ? 1 : 0) +
    (selectedBrand !== 'all' ? 1 : 0) +
    (priceRange !== 'all' ? 1 : 0) +
    (stockFilter !== 'all' ? 1 : 0) +
    (onlyNew ? 1 : 0);

  return (
    <>
      <PageMeta
        title={activeCategoryName}
        description="Browse Hot Wheels, Mini GT, Bburago, Matchbox, and collectible die-cast cars across India. Filter by brand, category, INR price, and live stock."
      />

      <div className="shop-header">
        <div className="container">
          <span className="eyebrow">Catalogue</span>
          <h1 className="section-title">{activeCategoryName}</h1>
          <p className="section-subtitle">
            {filtered.length} model{filtered.length === 1 ? '' : 's'} available in current view
          </p>
        </div>
      </div>

      <div className={`container shop-layout ${filtersOpen ? '' : 'no-filters'}`}>
        {filtersOpen && (
          <aside className="filters-panel" aria-label="Product filters">
            <div className="row-between" style={{ marginBottom: 14 }}>
              <strong style={{ fontFamily: 'var(--font-display)', fontSize: '0.96rem' }}>
                Filters
              </strong>
              <div className="row-gap" style={{ gap: 6 }}>
                <button type="button" className="btn-ghost btn-sm" onClick={clearFilters}>
                  Reset All
                </button>
                <button
                  type="button"
                  className="btn-ghost btn-sm"
                  onClick={() => setFiltersOpen(false)}
                  aria-label="Hide filters"
                >
                  Hide <X size={14} />
                </button>
              </div>
            </div>

            <div className="filter-group">
              <span className="filter-title">Category</span>
              <label className="filter-option">
                <input
                  type="radio"
                  name="category"
                  checked={selectedCategory === 'all'}
                  onChange={() => setCategory('all')}
                />
                All Categories
              </label>
              {categories.map((cat) => (
                <label key={cat.id} className="filter-option">
                  <input
                    type="radio"
                    name="category"
                    checked={selectedCategory === cat.slug}
                    onChange={() => setCategory(cat.slug)}
                  />
                  {cat.name}
                </label>
              ))}
            </div>

            <div className="filter-group">
              <span className="filter-title">Brand</span>
              <select
                className="select"
                value={selectedBrand}
                onChange={(e) => setSelectedBrand(e.target.value)}
                aria-label="Filter by brand"
              >
                <option value="all">All Brands</option>
                {brands.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </div>

            <div className="filter-group">
              <span className="filter-title">Price Range (INR)</span>
              {[
                ['all', 'Any price'],
                ['under-500', 'Under ₹500'],
                ['500-1500', '₹500 – ₹1,500'],
                ['1500-3000', '₹1,500 – ₹3,000'],
                ['over-3000', 'Above ₹3,000'],
              ].map(([val, label]) => (
                <label key={val} className="filter-option">
                  <input
                    type="radio"
                    name="price"
                    checked={priceRange === val}
                    onChange={() => setPriceRange(val)}
                  />
                  {label}
                </label>
              ))}
            </div>

            <div className="filter-group">
              <span className="filter-title">Availability</span>
              {[
                ['all', 'All listings'],
                ['in', 'In stock only'],
                ['out', 'Out of stock'],
              ].map(([val, label]) => (
                <label key={val} className="filter-option">
                  <input
                    type="radio"
                    name="stock"
                    checked={stockFilter === val}
                    onChange={() => setStockFilter(val)}
                  />
                  {label}
                </label>
              ))}
            </div>

            <div className="filter-group">
              <label className="filter-option">
                <input
                  type="checkbox"
                  checked={onlyNew}
                  onChange={(e) => setOnlyNew(e.target.checked)}
                />
                New arrivals only
              </label>
            </div>
          </aside>
        )}

        <div>
          <div className="shop-toolbar">
            <div className="search-box">
              <Search size={17} />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search models, brands, scales (e.g. 1:64, GT3, Mini GT)..."
                aria-label="Search die-cast models"
                id="shop-search-input"
              />
            </div>

            <div className="row-gap">
              <button
                type="button"
                className={`btn btn-sm ${filtersOpen ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => setFiltersOpen((o) => !o)}
                aria-expanded={filtersOpen}
                id="shop-filters-toggle"
              >
                <SlidersHorizontal size={15} />
                {filtersOpen
                  ? 'Hide Filters'
                  : activeFilterCount > 0
                  ? `Show Filters (${activeFilterCount})`
                  : 'Show Filters'}
              </button>

              <select
                className="select"
                style={{ width: 'auto', minWidth: 180 }}
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                aria-label="Sort products"
                id="shop-sort-select"
              >
                <option value="newest">Sort: Newest First</option>
                <option value="popular">Sort: Popular</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="name">Name: A to Z</option>
              </select>
            </div>
          </div>

          {(activeFilterCount > 0 || query) && (
            <div className="row-gap" style={{ marginBottom: 20 }}>
              {selectedCategory !== 'all' && (
                <button
                  type="button"
                  className="tag"
                  onClick={() => setCategory('all')}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}
                >
                  {activeCategoryName} <X size={12} />
                </button>
              )}
              {selectedBrand !== 'all' && (
                <button
                  type="button"
                  className="tag"
                  onClick={() => setSelectedBrand('all')}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}
                >
                  {selectedBrand} <X size={12} />
                </button>
              )}
              {priceRange !== 'all' && (
                <button
                  type="button"
                  className="tag"
                  onClick={() => setPriceRange('all')}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}
                >
                  {priceLabels[priceRange]} <X size={12} />
                </button>
              )}
              {stockFilter !== 'all' && (
                <button
                  type="button"
                  className="tag"
                  onClick={() => setStockFilter('all')}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}
                >
                  {stockFilter === 'in' ? 'In Stock Only' : 'Out of Stock'} <X size={12} />
                </button>
              )}
              {onlyNew && (
                <button
                  type="button"
                  className="tag tag-new"
                  onClick={() => setOnlyNew(false)}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}
                >
                  New Arrivals <X size={12} />
                </button>
              )}
              {(activeFilterCount > 1 || (activeFilterCount > 0 && query)) && (
                <button type="button" className="btn-ghost btn-sm" onClick={clearFilters}>
                  Clear All
                </button>
              )}
            </div>
          )}

          {loading ? (
            <div className="panel">Loading catalogue...</div>
          ) : filtered.length === 0 ? (
            <div className="panel stack-md" style={{ textAlign: 'center', padding: 56 }}>
              <h3 style={{ fontFamily: 'var(--font-display)' }}>No matching models found</h3>
              <p className="muted">Try adjusting your search or clearing active filters.</p>
              <div>
                <button type="button" className="btn btn-primary btn-sm" onClick={clearFilters}>
                  Clear Filters
                </button>
              </div>
            </div>
          ) : (
            <div className={filtersOpen ? 'products-grid-3' : 'products-grid'}>
              {filtered.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
