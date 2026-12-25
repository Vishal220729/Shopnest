import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Clock, MapPin, Search, Star, UtensilsCrossed } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { useLocationCity } from '../context/LocationContext';
import { apiFetch, fallbackImage, formatINR, isLogoAsset } from '../services/api';

const CUISINES = [
  'All',
  'South Indian Veg',
  'Biryani',
  'Kongu Cuisine',
  'Chettinad',
  'Madurai Special',
  'Bangalore Classics',
  'Coastal & Seafood',
  'Sweets & Heritage',
  'Italian',
  'Japanese',
  'Artisan Bistro',
];

const CITIES = [
  'All Cities',
  'Chennai',
  'Madurai',
  'Coimbatore',
  'Bengaluru',
  'Erode',
  'Villupuram',
  'Thoothukudi',
  'Salem',
  'Trichy',
  'Tirunelveli',
  'Karaikudi',
  'Thanjavur',
  'Kumbakonam',
  'Nagercoil',
  'Kallakurichi',
];

export default function RestaurantsPage() {
  const [searchParams] = useSearchParams();
  const { city: currentCity, area: currentArea, coords: currentCoords, setModalOpen } = useLocationCity();
  const [restaurants, setRestaurants] = useState([]);
  const [cuisine, setCuisine] = useState(searchParams.get('cuisine') || 'All');
  const [city, setCity] = useState(searchParams.get('city') || 'All Cities');
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const c = searchParams.get('cuisine');
    const ct = searchParams.get('city');
    if (c) setCuisine(c);
    if (ct) setCity(ct);
  }, [searchParams]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setLoading(true);
      const params = new URLSearchParams();
      params.set('user_city', currentCity || 'Coimbatore');
      if (currentCoords) {
        params.set('user_lat', currentCoords.lat.toFixed(5));
        params.set('user_lng', currentCoords.lng.toFixed(5));
      }
      if (cuisine !== 'All') params.set('cuisine', cuisine);
      if (city !== 'All Cities') params.set('city', city);
      if (search.trim()) params.set('search', search.trim());
      apiFetch(`/restaurants/?${params.toString()}`)
        .then(setRestaurants)
        .catch(() => setRestaurants([]))
        .finally(() => setLoading(false));
    }, 160);
    return () => clearTimeout(timer);
  }, [cuisine, city, search, currentCity, currentCoords]);

  return (
    <div>
      <section className="page-hero">
        <div className="container">
          <span className="eyebrow">South India Dining Directory</span>
          <h1>Restaurants &amp; Menus</h1>
          <p>
            Iconic restaurants across Chennai, Madurai, Coimbatore, Bengaluru, Erode, Villupuram, Thoothukudi, and more.
          </p>
        </div>
      </section>

      <section className="container" style={{ paddingTop: 24, paddingBottom: 56 }}>
        <div className="filter-panel">
          <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
            <div className="search-input-wrap" style={{ flex: '1 1 280px' }}>
              <Search size={16} />
              <input
                type="search"
                className="search-input"
                placeholder="Search restaurants, dishes, or cities..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <button className="btn btn-outline btn-sm" onClick={() => setModalOpen(true)}>
              <MapPin size={14} color="var(--accent)" />
              {currentArea ? `${currentArea}, ${currentCity}` : currentCity}
            </button>
            {(city !== 'All Cities' || cuisine !== 'All' || search) && (
              <button
                className="btn btn-ghost btn-sm"
                onClick={() => {
                  setCity('All Cities');
                  setCuisine('All');
                  setSearch('');
                }}
              >
                Reset
              </button>
            )}
          </div>

          <div>
            <div className="filter-label">City</div>
            <div className="chip-row">
              {CITIES.map((c) => (
                <button
                  key={c}
                  className={`chip ${city === c ? 'active' : ''}`}
                  style={{ height: 32, padding: '0 13px', fontSize: '0.78rem' }}
                  onClick={() => setCity(c)}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="filter-label">Cuisine</div>
            <div className="chip-row">
              {CUISINES.map((c) => (
                <button
                  key={c}
                  className={`chip ${cuisine === c ? 'active' : ''}`}
                  style={{ height: 32, padding: '0 13px', fontSize: '0.78rem' }}
                  onClick={() => setCuisine(c)}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div style={{ marginBottom: 16, fontSize: '0.86rem', color: 'var(--muted)', fontWeight: 600 }}>
          Showing <strong style={{ color: 'var(--navy)' }}>{restaurants.length}</strong>{' '}
          {restaurants.length === 1 ? 'restaurant' : 'restaurants'} sorted nearest to{' '}
          <strong style={{ color: 'var(--navy)' }}>{currentArea ? `${currentArea}, ${currentCity}` : currentCity}</strong>
          {city !== 'All Cities' ? ` · ${city}` : ''}
          {cuisine !== 'All' ? ` · ${cuisine}` : ''}
        </div>

        {loading ? (
          <div className="restaurant-grid">
            {[0, 1, 2, 3].map((k) => (
              <div key={k} className="skeleton" style={{ height: 340, borderRadius: 16 }} />
            ))}
          </div>
        ) : restaurants.length === 0 ? (
          <div className="empty-state">
            <h3>No restaurants found</h3>
            <p>Try resetting your city or cuisine filter.</p>
            <button
              className="btn btn-outline"
              onClick={() => {
                setCity('All Cities');
                setCuisine('All');
                setSearch('');
              }}
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="restaurant-grid">
            {restaurants.map((rest, idx) => (
              <motion.article
                key={rest.id}
                className="card rest-card"
                initial={{ opacity: 1, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                whileHover={{ y: -6, transition: { type: 'spring', stiffness: 360, damping: 22 } }}
                transition={{ duration: 0.26, delay: Math.min(idx * 0.025, 0.18) }}
              >
                <Link
                  to={`/restaurants/${rest.id}`}
                  className="card-media"
                  style={isLogoAsset(rest.display_image) ? { background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 } : undefined}
                >
                  <img
                    src={rest.display_image || fallbackImage('food')}
                    alt={rest.name}
                    loading="lazy"
                    style={isLogoAsset(rest.display_image) ? { objectFit: 'contain', width: '100%', height: '100%' } : undefined}
                    onError={(e) => {
                      e.currentTarget.src = fallbackImage('food');
                    }}
                  />
                  <span className="card-badge">{rest.cuisine}</span>
                </Link>
                <div className="card-body">
                  <div className="card-meta">
                    <span style={{ color: rest.is_open ? 'var(--veg)' : 'var(--nonveg)' }}>
                      {rest.is_open ? 'Accepting Orders' : 'Currently Closed'}
                    </span>
                    <span className="rating-pill">
                      <Star size={13} fill="#c24124" color="#c24124" /> {rest.rating} ({rest.reviews_count})
                    </span>
                  </div>
                  <Link to={`/restaurants/${rest.id}`}>
                    <h3 className="card-title" style={{ fontSize: '1.3rem', fontFamily: 'var(--font-display)', fontWeight: 500 }}>
                      {rest.name}
                    </h3>
                  </Link>
                  <p className="card-desc">{rest.tagline || rest.description}</p>
                  {rest.address && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.8rem', color: 'var(--muted)', marginBottom: 14 }}>
                      <MapPin size={13} /> {rest.address}
                    </div>
                  )}
                  <div className="rest-card-footer">
                    <span>
                      <Clock size={14} color="var(--accent)" /> {rest.delivery_info?.estimated_time || rest.delivery_time}
                    </span>
                    <span>
                      {rest.delivery_info?.is_local ? '⚡ Local' : `${rest.delivery_info?.distance_km} km`}
                      {' · '}
                      <strong style={{ color: 'var(--navy)' }}>{formatINR(rest.delivery_info?.delivery_fee ?? 29)}</strong>
                    </span>
                    <Link
                      to={`/restaurants/${rest.id}`}
                      className="btn btn-primary btn-sm"
                      style={{ marginLeft: 'auto' }}
                    >
                      View Menu <ArrowRight size={14} />
                    </Link>
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
