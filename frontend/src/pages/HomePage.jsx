import { useEffect, useRef, useState } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import {
  ArrowRight,
  Banknote,
  Clock,
  Mail,
  ShieldCheck,
  Star,
  Tag,
  Truck,
  UtensilsCrossed,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import AnimatedNumber from '../components/AnimatedNumber';
import InfoSteps from '../components/InfoSteps';
import LiveInfoTicker from '../components/LiveInfoTicker';
import ProductCard from '../components/ProductCard';
import RotatingWords from '../components/RotatingWords';
import SplitHeadline from '../components/SplitHeadline';
import { useCart } from '../context/CartContext';
import { useLocationCity } from '../context/LocationContext';
import { apiFetch, fallbackImage, isLogoAsset } from '../services/api';

const MARQUEE = [
  'Fresh Food & Everyday Shopping',
  '42+ Iconic South India Restaurants',
  'Free Delivery Above ₹499',
  'Cash on Delivery & Pay Later',
  '14+ Cities Served Daily',
  'Verified Quality & Fast Dispatch',
];

export default function HomePage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [email, setEmail] = useState('');
  const [subMsg, setSubMsg] = useState('');
  const { showToast } = useCart();
  const { city } = useLocationCity();
  const heroRef = useRef(null);
  const { scrollYProgress: heroScroll } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const heroImageY = useTransform(heroScroll, [0, 1], [0, 42]);
  const heroImageScale = useTransform(heroScroll, [0, 1], [1, 1.06]);
  const badgeY = useTransform(heroScroll, [0, 1], [0, -28]);

  useEffect(() => {
    apiFetch('/home/')
      .then(setData)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleSubscribe = async (e) => {
    e.preventDefault();
    try {
      const res = await apiFetch('/newsletter/', { method: 'POST', body: { email } });
      setSubMsg(res.message);
      setEmail('');
      showToast(res.message);
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const productCats = (data?.categories || []).filter((c) => c.category_type === 'product');

  return (
    <div>
      {/* Navy & Orange Hero Banner */}
      <section className="hero-navy" ref={heroRef}>
        <motion.div
          aria-hidden="true"
          className="hero-orb hero-orb-1"
          animate={{ x: [0, 18, 0], y: [0, -14, 0], opacity: [0.35, 0.52, 0.35] }}
          transition={{ repeat: Infinity, duration: 14, ease: 'easeInOut' }}
        />
        <motion.div
          aria-hidden="true"
          className="hero-orb hero-orb-2"
          animate={{ x: [0, -16, 0], y: [0, 16, 0], opacity: [0.22, 0.36, 0.22] }}
          transition={{ repeat: Infinity, duration: 16, ease: 'easeInOut' }}
        />
        <div className="hero-grid" style={{ position: 'relative', zIndex: 2 }}>
          <motion.div
            className="hero-copy"
            initial={{ opacity: 1, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          >
            <LiveInfoTicker />
            <h1>
              Everything you shop. Every kitchen you{' '}
              <RotatingWords words={['crave.', 'love.', 'discover.', 'order.']} />
            </h1>
            <p>
              Order curated everyday products and signature dishes from iconic restaurants across Chennai, Madurai, Coimbatore, Bengaluru, Erode, Villupuram &amp; Thoothukudi — delivered fast with Cash on Delivery.
            </p>
            <div className="hero-ctas">
              <motion.div whileHover={{ y: -2, scale: 1.02 }} whileTap={{ scale: 0.97 }}>
                <Link to="/products" className="btn btn-accent btn-lg">
                  Shop Products <ArrowRight size={17} />
                </Link>
              </motion.div>
              <motion.div whileHover={{ y: -2, scale: 1.02 }} whileTap={{ scale: 0.97 }}>
                <Link to="/restaurants" className="btn btn-outline btn-lg" style={{ background: 'transparent', borderColor: 'rgba(255,255,255,0.35)', color: '#fff' }}>
                  Explore Restaurants
                </Link>
              </motion.div>
            </div>
            <div className="hero-metrics">
              <div className="hero-metric">
                <strong><AnimatedNumber value={data?.stats?.products ?? 13} suffix="+" /></strong>
                <span>Active Products</span>
              </div>
              <div className="hero-metric">
                <strong><AnimatedNumber value={data?.stats?.restaurants ?? 42} /></strong>
                <span>Partner Restaurants</span>
              </div>
              <div className="hero-metric">
                <strong><AnimatedNumber value={data?.stats?.dishes ?? 171} suffix="+" /></strong>
                <span>Live Food Items</span>
              </div>
            </div>
          </motion.div>

          <motion.div
            className="hero-visual"
            style={{ y: heroImageY }}
            initial={{ opacity: 1, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="hero-photo-main">
              <motion.img
                src="/images/hero_dining.jpg"
                alt="SHOPNEST food & products showcase"
                style={{ scale: heroImageScale }}
              />
            </div>
            <motion.div
              className="hero-float-top"
              animate={{ y: [0, -5, 0] }}
              transition={{ repeat: Infinity, duration: 6, ease: 'easeInOut' }}
            >
              <Clock size={14} color="var(--accent)" />
              <span>25–35 min in {city}</span>
            </motion.div>
            <motion.div
              className="hero-float-card"
              style={{ y: badgeY }}
              whileHover={{ scale: 1.04, y: -4 }}
              transition={{ type: 'spring', stiffness: 320, damping: 22 }}
            >
              <img src="/images/headphones.jpg" alt="Featured product" />
              <div>
                <div style={{ fontSize: '0.68rem', fontWeight: 800, color: 'var(--accent)', textTransform: 'uppercase' }}>
                  Flash Deal
                </div>
                <strong style={{ display: 'block', fontSize: '0.86rem' }}>Up to 30% Off Audio</strong>
                <span style={{ fontSize: '0.76rem', color: 'var(--muted)' }}>Pay on Delivery Available</span>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      <div className="marquee-band" aria-hidden="true">
        <div className="marquee-track">
          {[...MARQUEE, ...MARQUEE].map((t, i) => (
            <span key={i} className="marquee-item">
              {t} <span className="marquee-sep" />
            </span>
          ))}
        </div>
      </div>

      {/* Shop by Category */}
      <section className="section-pad">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="eyebrow">Browse Faster</span>
              <h2><SplitHeadline text="Shop by Category" /></h2>
            </div>
            <Link to="/products" className="btn btn-outline btn-sm">All Categories <ArrowRight size={14} /></Link>
          </div>
          <div className="category-grid">
            {productCats.map((cat, idx) => (
              <motion.div
                key={cat.id}
                initial={{ opacity: 1, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                whileHover={{ y: -4, scale: 1.015 }}
                whileTap={{ scale: 0.98 }}
                transition={{ type: 'spring', stiffness: 340, damping: 24, delay: idx * 0.03 }}
              >
                <Link to={`/products?category=${cat.id}`} className="cat-card">
                  <div>
                    <strong style={{ display: 'block', fontSize: '1.02rem', color: 'var(--navy)' }}>{cat.name}</strong>
                    <small style={{ color: 'var(--muted)', display: 'block', marginTop: 4 }}>{cat.product_count} products</small>
                  </div>
                  <ArrowRight size={18} color="var(--accent)" />
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="section-pad" style={{ paddingTop: 0 }}>
        <div className="container">
          <div className="section-header">
            <div>
              <span className="eyebrow">Curated Store</span>
              <h2><SplitHeadline text="Featured Products" /></h2>
              <p>Curated electronics, wearables, footwear, and everyday essentials ready to ship.</p>
            </div>
            <Link to="/products" className="btn btn-primary btn-sm">View All Products <ArrowRight size={14} /></Link>
          </div>
          {loading ? (
            <div className="product-grid">
              {[0, 1, 2, 3].map((k) => <div key={k} className="skeleton" style={{ height: 320 }} />)}
            </div>
          ) : (
            <div className="product-grid">
              {(data?.products || []).slice(0, 8).map((p, idx) => (
                <ProductCard key={p.id} product={p} index={idx} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Special Offers Banner */}
      <section className="container" style={{ paddingBottom: 48 }}>
        <motion.div
          initial={{ opacity: 1, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 'some' }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          style={{
            background: 'linear-gradient(120deg, #0F1E36 0%, #1B3156 100%)',
            color: '#fff',
            borderRadius: 20,
            padding: '36px 40px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 24,
            flexWrap: 'wrap',
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          <motion.div
            aria-hidden="true"
            animate={{ x: [0, 22, 0], opacity: [0.22, 0.38, 0.22] }}
            transition={{ repeat: Infinity, duration: 12, ease: 'easeInOut' }}
            style={{
              position: 'absolute',
              right: -60,
              top: -60,
              width: 240,
              height: 240,
              borderRadius: '50%',
              background: '#F97316',
              filter: 'blur(65px)',
              pointerEvents: 'none',
            }}
          />
          <div style={{ position: 'relative', zIndex: 2 }}>
            <span className="eyebrow" style={{ color: '#fb923c' }}><Tag size={14} /> Special Offers</span>
            <h2 style={{ margin: '8px 0 8px', fontSize: 'clamp(1.6rem, 2.8vw, 2.2rem)', fontWeight: 800 }}>
              Free Delivery on Products ₹499+ &amp; Food ₹399+
            </h2>
            <p style={{ margin: 0, color: 'rgba(255,255,255,0.78)', maxWidth: 560 }}>
              Shop from multiple restaurants at once — SHOPNEST automatically keeps each restaurant order separated for accurate kitchen dispatch.
            </p>
          </div>
          <motion.div style={{ position: 'relative', zIndex: 2 }} whileHover={{ y: -2, scale: 1.03 }} whileTap={{ scale: 0.97 }}>
            <Link to="/restaurants" className="btn btn-accent btn-lg">Order Food Now</Link>
          </motion.div>
        </motion.div>
      </section>

      {/* Animated 4-Step How It Works Showcase */}
      <InfoSteps />

      {/* Popular Restaurants */}
      <section className="section-pad" style={{ background: '#fff', borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)' }}>
        <div className="container">
          <div className="section-header">
            <div>
              <span className="eyebrow">South India's Icons</span>
              <h2><SplitHeadline text="Popular Restaurants" /></h2>
              <p>Real storefront photos, authentic menus &amp; INR prices across Tamil Nadu &amp; Bengaluru.</p>
            </div>
            <Link to="/restaurants" className="btn btn-outline btn-sm">All {data?.stats?.restaurants || 42} Restaurants <ArrowRight size={14} /></Link>
          </div>

          <div className="restaurant-grid">
            {(data?.restaurants || []).slice(0, 6).map((rest, idx) => (
              <motion.article
                key={rest.id}
                className="card rest-card"
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 'some' }}
                transition={{ duration: 0.35, delay: idx * 0.04 }}
              >
                <Link
                  to={`/restaurants/${rest.id}`}
                  className="card-media"
                  style={isLogoAsset(rest.display_image) ? { background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 18 } : undefined}
                >
                  <img
                    src={rest.display_image || fallbackImage('food')}
                    alt={rest.name}
                    loading="lazy"
                    style={isLogoAsset(rest.display_image) ? { objectFit: 'contain', width: '100%', height: '100%' } : undefined}
                    onError={(e) => { e.currentTarget.src = fallbackImage('food'); }}
                  />
                  <span className="card-badge">{rest.cuisine}</span>
                </Link>
                <div className="card-body">
                  <div className="card-meta">
                    <span style={{ color: rest.is_open ? 'var(--veg)' : 'var(--nonveg)' }}>
                      {rest.is_open ? 'Open Now' : 'Closed'}
                    </span>
                    <span className="rating-pill">
                      <Star size={13} fill="#f97316" color="#f97316" /> {rest.rating} ({rest.reviews_count})
                    </span>
                  </div>
                  <Link to={`/restaurants/${rest.id}`}>
                    <h3 className="card-title" style={{ fontSize: '1.15rem' }}>{rest.name}</h3>
                  </Link>
                  <p className="card-desc">{rest.tagline || rest.description}</p>
                  <div className="rest-card-footer">
                    <span><Clock size={14} /> {rest.delivery_time}</span>
                    <span><UtensilsCrossed size={14} /> {rest.menu_count} dishes</span>
                    <Link to={`/restaurants/${rest.id}`} style={{ marginLeft: 'auto', fontWeight: 700, color: 'var(--accent)', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                      Menu <ArrowRight size={13} />
                    </Link>
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      {/* Best Sellers */}
      {data?.best_sellers?.length > 0 && (
        <section className="section-pad">
          <div className="container">
            <div className="section-header">
              <div>
                <span className="eyebrow">Customer Favorites</span>
                <h2><SplitHeadline text="Best-Selling Products" /></h2>
              </div>
              <Link to="/products?sort=popularity" className="btn btn-outline btn-sm">See More</Link>
            </div>
            <div className="product-grid">
              {data.best_sellers.map((p, idx) => (
                <ProductCard key={p.id} product={p} index={idx} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Customer Benefits */}
      <section className="section-pad" style={{ paddingTop: 0 }}>
        <div className="container">
          <div className="trust-grid">
            {[
              { icon: Banknote, title: 'Cash on Delivery', desc: 'Pay comfortably in cash or on arrival — no card or online payment required.' },
              { icon: Truck, title: 'Fast Doorstep Delivery', desc: 'Every restaurant prepares your meal fresh and delivers straight to your address.' },
              { icon: Clock, title: 'Live Order Tracking', desc: 'Follow every order from confirmation and kitchen prep right to your door.' },
              { icon: ShieldCheck, title: 'Verified Quality', desc: 'Trusted products and authentic partner restaurants across 14+ cities.' },
            ].map((item) => (
              <div key={item.title} className="trust-card">
                <div className="trust-icon"><item.icon size={20} /></div>
                <h3>{item.title}</h3>
                <p>{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Newsletter Subscription */}
      <section className="container" style={{ paddingBottom: 16 }}>
        <div className="panel" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 24, flexWrap: 'wrap', background: 'var(--accent-soft)', borderColor: '#fed7aa' }}>
          <div>
            <span className="eyebrow"><Mail size={14} /> Newsletter</span>
            <h3 style={{ margin: '6px 0 4px', fontSize: '1.4rem', fontWeight: 800, color: 'var(--navy)' }}>Get fresh deals &amp; new restaurant alerts</h3>
            <p style={{ margin: 0, color: 'var(--ink-secondary)', fontSize: '0.9rem' }}>Exclusive offers, seasonal specials, and newly joined kitchens — straight to your inbox.</p>
          </div>
          <form onSubmit={handleSubscribe} style={{ display: 'flex', gap: 10, flexWrap: 'wrap', flex: '1 1 320px', maxWidth: 460 }}>
            <input
              type="email"
              required
              className="input"
              style={{ flex: 1, minWidth: 200 }}
              placeholder="Enter your email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <button type="submit" className="btn btn-primary">Subscribe</button>
          </form>
          {subMsg && <div style={{ width: '100%', color: 'var(--veg)', fontWeight: 700, fontSize: '0.86rem' }}>{subMsg}</div>}
        </div>
      </section>
    </div>
  );
}
