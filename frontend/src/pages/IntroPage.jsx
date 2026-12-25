import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  Banknote,
  Clock,
  MapPin,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Store,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import AuthModal from '../components/AuthModal';
import { useAuth } from '../context/AuthContext';
import { apiFetch, fallbackImage, formatINR } from '../services/api';

const FALLBACK_ITEMS = [
  { id: 'f1', name: 'Studio Wireless Headphones', price: 4999, image: '/images/headphones.jpg', tag: 'Electronics' },
  { id: 'f2', name: 'Keyform Mechanical Keyboard', price: 4299, image: '/images/keyboard.jpg', tag: 'Desk & Living' },
  { id: 'f3', name: 'Nomad Weatherproof Backpack', price: 2899, image: '/images/backpack.jpg', tag: 'Essentials' },
];

export default function IntroPage({ onEnterStore }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState('login');
  const [featured, setFeatured] = useState(FALLBACK_ITEMS);
  const [activeIdx, setActiveIdx] = useState(0);
  const [counts, setCounts] = useState({ products: 13, restaurants: 43, cities: 15 });

  useEffect(() => {
    let alive = true;
    Promise.all([
      apiFetch('/products/?page_size=12').catch(() => null),
      apiFetch('/restaurants/').catch(() => null),
    ]).then(([prodData, restData]) => {
      if (!alive) return;
      const pList = Array.isArray(prodData) ? prodData : prodData?.results || [];
      const rList = Array.isArray(restData) ? restData : [];
      const valid = pList
        .filter((p) => p?.display_image)
        .map((p) => ({
          id: p.id,
          name: p.name,
          price: p.price,
          image: p.display_image,
          tag: p.category_name || 'Featured',
        }));
      if (valid.length >= 2) setFeatured(valid);
      setCounts({
        products: prodData?.count || pList.length || 13,
        restaurants: rList.length || 43,
        cities: 15,
      });
    });
    return () => { alive = false; };
  }, []);

  useEffect(() => {
    if (featured.length <= 1) return undefined;
    const t = setInterval(() => setActiveIdx((i) => (i + 1) % featured.length), 4200);
    return () => clearInterval(t);
  }, [featured.length]);

  const handleExplore = (mode = 'login') => {
    if (user) {
      sessionStorage.setItem('shopnest_intro_seen', '1');
      if (onEnterStore) onEnterStore();
      navigate(user.is_admin ? '/admin' : user.role === 'restaurant_manager' ? '/manager' : '/');
      return;
    }
    setAuthMode(mode);
    setAuthOpen(true);
  };

  const handleGuestContinue = () => {
    sessionStorage.setItem('shopnest_intro_seen', '1');
    setAuthOpen(false);
    if (onEnterStore) onEnterStore();
    else navigate('/');
  };

  const mainItem = featured[activeIdx % featured.length] || FALLBACK_ITEMS[0];
  const sideTop = featured[(activeIdx + 1) % featured.length] || FALLBACK_ITEMS[1];
  const sideBottom = featured[(activeIdx + 2) % featured.length] || FALLBACK_ITEMS[2];

  return (
    <div className="intro-shell">
      {/* Subtle Ambient Background */}
      <div className="intro-grid-bg" aria-hidden="true" />
      <div className="intro-orb intro-orb-violet" aria-hidden="true" />
      <div className="intro-orb intro-orb-orange" aria-hidden="true" />

      {/* Minimal Top Bar */}
      <header className="intro-header">
        <div className="intro-brand">
          <img src="/images/shopnest-icon.png" alt="ShopNest" className="intro-brand-icon" />
          <span className="intro-brand-name">
            SHOP<span>NEST</span>
          </span>
        </div>
        <div className="intro-header-actions">
          {user ? (
            <button type="button" className="btn btn-accent btn-sm" onClick={() => handleExplore('login')}>
              Enter Store <ArrowRight size={15} />
            </button>
          ) : (
            <>
              <button
                type="button"
                className="intro-ghost-btn"
                onClick={() => handleExplore('login')}
              >
                Sign In
              </button>
              <button
                type="button"
                className="btn btn-accent btn-sm"
                onClick={() => handleExplore('register')}
              >
                Get Started <ArrowRight size={14} />
              </button>
            </>
          )}
        </div>
      </header>

      {/* Main Hero Introduction */}
      <main className="intro-main">
        <motion.div
          className="intro-left"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="intro-eyebrow">
            <Sparkles size={13} />
            <span>Multi-Vendor E-Commerce &amp; Dining Platform</span>
          </div>

          <h1 className="intro-title">
            Everything you shop.
            <br />
            Every kitchen you <span>crave.</span>
          </h1>

          <p className="intro-desc">
            Discover curated everyday products and order authentic dishes from iconic South Indian restaurants across {counts.cities} cities — delivered fast with Cash on Delivery.
          </p>

          <div className="intro-cta-row">
            <motion.button
              type="button"
              className="intro-explore-btn"
              whileHover={{ y: -2, scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => handleExplore('login')}
            >
              <span>Explore SHOPNEST</span>
              <ArrowRight size={19} />
            </motion.button>
            <button
              type="button"
              className="intro-secondary-btn"
              onClick={() => handleExplore('register')}
            >
              Create Account
            </button>
          </div>

          <div className="intro-features">
            <span><Banknote size={15} /> Cash on Delivery</span>
            <span><Clock size={15} /> Live Area ETA</span>
            <span><ShieldCheck size={15} /> Verified Partners</span>
          </div>

          <div className="intro-stats">
            <div className="intro-stat">
              <strong className="tabular">{counts.products}+</strong>
              <span>Live Products</span>
            </div>
            <div className="intro-stat-sep" />
            <div className="intro-stat">
              <strong className="tabular">{counts.restaurants}</strong>
              <span>Restaurants</span>
            </div>
            <div className="intro-stat-sep" />
            <div className="intro-stat">
              <strong className="tabular">{counts.cities}</strong>
              <span>TN &amp; BLR Cities</span>
            </div>
          </div>
        </motion.div>

        {/* Right Floating Showcase Collage */}
        <motion.div
          className="intro-right"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="intro-collage">
            {/* Primary Dynamic Product Card */}
            <div className="intro-card intro-card-main">
              <AnimatePresence mode="wait">
                <motion.div
                  key={mainItem.id}
                  initial={{ opacity: 0, scale: 1.03 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.35 }}
                  style={{ position: 'absolute', inset: 0 }}
                >
                  <img
                    src={mainItem.image}
                    alt={mainItem.name}
                    onError={(e) => { e.currentTarget.src = fallbackImage('product'); }}
                  />
                  <div className="intro-card-scrim" />
                  <div className="intro-card-info">
                    <div>
                      <span className="intro-card-tag">{mainItem.tag}</span>
                      <strong>{mainItem.name}</strong>
                    </div>
                    <span className="intro-card-price tabular">{formatINR(mainItem.price)}</span>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Right Stacked Mini Cards */}
            <div className="intro-card-stack">
              <div className="intro-card intro-card-mini">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={`t-${sideTop.id}`}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.35 }}
                    style={{ position: 'absolute', inset: 0 }}
                  >
                    <img
                      src={sideTop.image}
                      alt={sideTop.name}
                      onError={(e) => { e.currentTarget.src = fallbackImage('product'); }}
                    />
                    <div className="intro-card-scrim" />
                    <div className="intro-card-mini-label">
                      <ShoppingBag size={12} /> {sideTop.tag}
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>

              <div className="intro-card intro-card-mini">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={`b-${sideBottom.id}`}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.35 }}
                    style={{ position: 'absolute', inset: 0 }}
                  >
                    <img
                      src={sideBottom.image}
                      alt={sideBottom.name}
                      onError={(e) => { e.currentTarget.src = fallbackImage('dish'); }}
                    />
                    <div className="intro-card-scrim" />
                    <div className="intro-card-mini-label">
                      <Sparkles size={12} /> {sideBottom.tag}
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>

            {/* Floating Delivery Pill */}
            <motion.div
              className="intro-float-chip intro-float-top"
              animate={{ y: [0, -6, 0] }}
              transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
            >
              <Store size={14} color="#fb923c" />
              <span>{counts.restaurants} Verified Kitchens</span>
            </motion.div>

            <motion.div
              className="intro-float-chip intro-float-bottom"
              animate={{ y: [0, 6, 0] }}
              transition={{ duration: 5.2, repeat: Infinity, ease: 'easeInOut' }}
            >
              <MapPin size={14} color="#22c55e" />
              <span>Smart City Delivery · 20–35 min</span>
            </motion.div>
          </div>
        </motion.div>
      </main>

      {/* Login / Sign Up Popup Modal */}
      <AuthModal
        open={authOpen}
        initialMode={authMode}
        onClose={() => setAuthOpen(false)}
        onGuestContinue={handleGuestContinue}
      />
    </div>
  );
}
