import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Clock, MapPin, Plus, Search, Star } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useLocationCity } from '../context/LocationContext';
import { apiFetch, fallbackImage, formatINR } from '../services/api';

export default function RestaurantDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const { addToCart } = useCart();
  const { city, coords } = useLocationCity();
  const navigate = useNavigate();
  const [restaurant, setRestaurant] = useState(null);
  const [vegOnly, setVegOnly] = useState(false);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setLoading(true);
    const params = new URLSearchParams();
    params.set('user_city', city || 'Coimbatore');
    if (coords) {
      params.set('user_lat', coords.lat.toFixed(5));
      params.set('user_lng', coords.lng.toFixed(5));
    }
    if (vegOnly) params.set('veg', 'true');
    if (search.trim()) params.set('search', search.trim());
    apiFetch(`/restaurants/${id}/?${params.toString()}`)
      .then(setRestaurant)
      .catch(() => setRestaurant(null))
      .finally(() => setLoading(false));
  }, [id, vegOnly, search, city, coords]);

  const sections = useMemo(() => {
    const map = {};
    (restaurant?.menu_items || []).forEach((item) => {
      const sec = item.section || 'Menu';
      if (!map[sec]) map[sec] = [];
      map[sec].push(item);
    });
    return Object.entries(map);
  }, [restaurant]);

  const handleAdd = async (dish) => {
    if (!user) {
      navigate(`/login?next=/restaurants/${id}`);
      return;
    }
    await addToCart('dish', dish.id, 1, dish.name);
  };

  if (loading && !restaurant) {
    return (
      <div className="container section-pad">
        <div className="skeleton" style={{ height: 340, borderRadius: 24 }} />
      </div>
    );
  }

  if (!restaurant) {
    return (
      <div className="container section-pad">
        <div className="empty-state">
          <h3>Restaurant not found</h3>
          <Link to="/restaurants" className="btn btn-primary">
            Back to Restaurants
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div>
      <section style={{ position: 'relative', background: 'var(--ink)', color: '#fff', overflow: 'hidden' }}>
        <img
          src={restaurant.banner_url || restaurant.display_image || fallbackImage('food')}
          alt={restaurant.name}
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', opacity: 0.4 }}
          onError={(e) => {
            e.currentTarget.src = fallbackImage('food');
          }}
        />
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'linear-gradient(to top, rgba(22,22,20,0.92), rgba(22,22,20,0.35))',
          }}
        />
        <div className="container" style={{ position: 'relative', zIndex: 2, padding: '36px 24px 52px' }}>
          <Link
            to="/restaurants"
            style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: 'rgba(255,255,255,0.82)', fontSize: '0.88rem', fontWeight: 600, marginBottom: 24 }}
          >
            <ArrowLeft size={16} /> All Restaurants
          </Link>
          <span className="eyebrow" style={{ color: '#f3d7cf', display: 'block' }}>{restaurant.cuisine}</span>
          <h1 className="display-font" style={{ fontSize: 'clamp(2.2rem, 4.4vw, 3.6rem)', fontWeight: 500, margin: '8px 0 12px', lineHeight: 1.06 }}>
            {restaurant.name}
          </h1>
          <p style={{ color: 'rgba(255,255,255,0.82)', maxWidth: 640, margin: '0 0 22px', fontSize: '1rem' }}>
            {restaurant.description || restaurant.tagline}
          </p>
          <div style={{ display: 'flex', gap: 22, flexWrap: 'wrap', fontSize: '0.88rem', fontWeight: 600 }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <Star size={15} fill="#f59e0b" color="#f59e0b" /> {restaurant.rating} ({restaurant.reviews_count} reviews)
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <Clock size={15} /> {restaurant.delivery_info?.estimated_time || restaurant.delivery_time} to {city}
              {restaurant.delivery_info && ` · ${restaurant.delivery_info.delivery_tier} (${formatINR(restaurant.delivery_info.delivery_fee)})`}
            </span>
            {restaurant.address && (
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <MapPin size={15} /> {restaurant.address}
              </span>
            )}
          </div>
        </div>
      </section>

      <section className="container" style={{ paddingTop: 32, paddingBottom: 72 }}>
        <div className="filter-bar">
          <div className="chip-row">
            <button
              className={`chip ${!vegOnly ? 'active' : ''}`}
              onClick={() => setVegOnly(false)}
            >
              All Dishes
            </button>
            <button
              className={`chip ${vegOnly ? 'active' : ''}`}
              onClick={() => setVegOnly(true)}
              style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}
            >
              <span className="diet-mark" style={{ width: 13, height: 13, borderColor: vegOnly ? '#4ade80' : 'var(--veg)' }} />
              Veg Only
            </button>
          </div>
          <div className="search-input-wrap">
            <Search size={16} />
            <input
              type="search"
              className="search-input"
              placeholder="Search dishes in this menu..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {sections.length === 0 ? (
          <div className="empty-state">
            <h3>No dishes match your filter</h3>
            <p>Try showing all dishes or clearing your search.</p>
          </div>
        ) : (
          sections.map(([sectionName, dishes]) => (
            <div key={sectionName} style={{ marginBottom: 48 }}>
              <h2 className="display-font" style={{ fontSize: '1.7rem', fontWeight: 500, margin: '0 0 20px', paddingBottom: 10, borderBottom: '1px solid var(--border)' }}>
                {sectionName}
              </h2>
              <div className="dish-grid">
                {dishes.map((dish, idx) => (
                  <motion.article
                    key={dish.id}
                    className="dish-card"
                    initial={{ opacity: 0, y: 14 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 'some' }}
                    transition={{ duration: 0.35, delay: Math.min(idx * 0.04, 0.2) }}
                  >
                    <div className="dish-info">
                      <div className="dish-top">
                        <span className={`diet-mark ${dish.is_veg ? '' : 'nonveg'}`} title={dish.is_veg ? 'Vegetarian' : 'Non-Vegetarian'} />
                        {dish.is_bestseller && (
                          <span style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--accent)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                            Bestseller
                          </span>
                        )}
                        <span className="rating-pill" style={{ marginLeft: 'auto', fontSize: '0.76rem' }}>
                          <Star size={12} fill="#c24124" color="#c24124" /> {dish.rating}
                        </span>
                      </div>
                      <h3 className="card-title" style={{ marginBottom: 4 }}>{dish.name}</h3>
                      <p className="card-desc" style={{ marginBottom: 12 }}>{dish.description}</p>
                      <div style={{ marginTop: 'auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
                        <div className="price-block">
                          <span className="price">{formatINR(dish.price)}</span>
                          {dish.original_price && Number(dish.original_price) > Number(dish.price) && (
                            <span className="price-old">{formatINR(dish.original_price)}</span>
                          )}
                        </div>
                        <button className="btn btn-outline btn-sm" onClick={() => handleAdd(dish)}>
                          <Plus size={14} /> Add
                        </button>
                      </div>
                    </div>
                    <div className="dish-media">
                      <img
                        src={dish.display_image || fallbackImage('dish')}
                        alt={dish.name}
                        loading="lazy"
                        onError={(e) => {
                          e.currentTarget.src = fallbackImage('dish');
                        }}
                      />
                    </div>
                  </motion.article>
                ))}
              </div>
            </div>
          ))
        )}
      </section>
    </div>
  );
}
