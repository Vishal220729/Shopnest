import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Search, SlidersHorizontal } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import ProductCard from '../components/ProductCard';
import { apiFetch } from '../services/api';

export default function ProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCat, setSelectedCat] = useState(searchParams.get('category') || 'all');
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [sort, setSort] = useState(searchParams.get('sort') || 'featured');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [page, setPage] = useState(1);
  const [meta, setMeta] = useState({ count: 0, total_pages: 1 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch('/categories/?type=product').then(setCategories).catch(() => {});
  }, []);

  useEffect(() => {
    const q = searchParams.get('search');
    if (q !== null && q !== search) setSearch(q);
  }, [searchParams]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setLoading(true);
      const params = new URLSearchParams();
      params.set('paginate', 'true');
      params.set('page', String(page));
      params.set('page_size', '8');
      if (selectedCat !== 'all') params.set('category', selectedCat);
      if (search.trim()) params.set('search', search.trim());
      if (sort) params.set('sort', sort);
      if (minPrice) params.set('min_price', minPrice);
      if (maxPrice) params.set('max_price', maxPrice);

      apiFetch(`/products/?${params.toString()}`)
        .then((res) => {
          setProducts(res.results || []);
          setMeta({ count: res.count || 0, total_pages: res.total_pages || 1 });
        })
        .catch(() => setProducts([]))
        .finally(() => setLoading(false));
    }, 180);
    return () => clearTimeout(timer);
  }, [selectedCat, search, sort, minPrice, maxPrice, page]);

  const resetAll = () => {
    setSelectedCat('all');
    setSearch('');
    setMinPrice('');
    setMaxPrice('');
    setSort('featured');
    setPage(1);
    setSearchParams({});
  };

  return (
    <div>
      <section className="page-hero">
        <div className="container">
          <span className="eyebrow">SHOPNEST Marketplace</span>
          <h1>All Products</h1>
          <p>Browse curated electronics, wearables, footwear, and everyday essentials at great prices.</p>
        </div>
      </section>

      <section className="container" style={{ paddingTop: 24, paddingBottom: 56 }}>
        <div className="filter-panel">
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
            <div className="search-input-wrap" style={{ flex: '1 1 260px' }}>
              <Search size={16} />
              <input
                type="search"
                className="search-input"
                placeholder="Search products, brands..."
                value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              />
            </div>
            <input
              type="number"
              className="select-input"
              style={{ width: 98 }}
              placeholder="Min ₹"
              value={minPrice}
              onChange={(e) => { setMinPrice(e.target.value); setPage(1); }}
            />
            <input
              type="number"
              className="select-input"
              style={{ width: 98 }}
              placeholder="Max ₹"
              value={maxPrice}
              onChange={(e) => { setMaxPrice(e.target.value); setPage(1); }}
            />
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <SlidersHorizontal size={15} color="var(--muted)" />
              <select
                className="select-input"
                value={sort}
                onChange={(e) => { setSort(e.target.value); setPage(1); }}
                aria-label="Sort products"
              >
                <option value="featured">Featured</option>
                <option value="popularity">Popularity</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="rating">Top Rated</option>
                <option value="newest">Newest</option>
              </select>
            </div>
            {(selectedCat !== 'all' || search || minPrice || maxPrice) && (
              <button className="btn btn-ghost btn-sm" onClick={resetAll}>Reset</button>
            )}
          </div>

          <div>
            <div className="filter-label">Category</div>
            <div className="chip-row">
              <button
                className={`chip ${selectedCat === 'all' ? 'active' : ''}`}
                style={{ height: 32, padding: '0 13px', fontSize: '0.78rem' }}
                onClick={() => { setSelectedCat('all'); setPage(1); }}
              >
                All
              </button>
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  className={`chip ${selectedCat === String(cat.id) ? 'active' : ''}`}
                  style={{ height: 32, padding: '0 13px', fontSize: '0.78rem' }}
                  onClick={() => { setSelectedCat(String(cat.id)); setPage(1); }}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div style={{ marginBottom: 16, fontSize: '0.84rem', color: 'var(--muted)', fontWeight: 600 }}>
          Showing {products.length} of {meta.count} products
        </div>

        {loading ? (
          <div className="product-grid">
            {[0, 1, 2, 3, 4, 5, 6, 7].map((k) => (
              <div key={k} className="skeleton" style={{ height: 320, borderRadius: 16 }} />
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="empty-state">
            <h3>No products match your filters</h3>
            <p>Try resetting your search, category, or price range.</p>
            <button className="btn btn-outline" onClick={resetAll}>Reset Filters</button>
          </div>
        ) : (
          <>
            <div className="product-grid">
              {products.map((p, idx) => (
                <ProductCard key={p.id} product={p} index={idx} />
              ))}
            </div>

            {meta.total_pages > 1 && (
              <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 12, marginTop: 36 }}>
                <button className="btn btn-outline btn-sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
                  <ChevronLeft size={16} /> Prev
                </button>
                <span style={{ fontSize: '0.88rem', fontWeight: 700, color: 'var(--navy)' }}>
                  Page {page} of {meta.total_pages}
                </span>
                <button className="btn btn-outline btn-sm" disabled={page >= meta.total_pages} onClick={() => setPage((p) => p + 1)}>
                  Next <ChevronRight size={16} />
                </button>
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
}
