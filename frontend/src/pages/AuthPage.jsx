import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Banknote, ChevronLeft, ChevronRight, Eye, EyeOff, ShieldCheck, Store } from 'lucide-react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { apiFetch, fallbackImage, formatINR } from '../services/api';

const FALLBACK_SLIDES = [
  { id: 'fallback-1', name: 'ShopNest Everyday Essentials', price: null, category_name: 'Featured Collection', image: '/images/hero_lifestyle.jpg' },
  { id: 'fallback-2', name: 'Iconic South Indian Dining', price: null, category_name: 'Partner Restaurants', image: '/images/hero_dining.jpg' },
];

export default function AuthPage({ mode = 'login' }) {
  const isRegister = mode === 'register';
  const { login, register } = useAuth();
  const { showToast } = useCart();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const next = params.get('next') || '/';

  const [slides, setSlides] = useState(FALLBACK_SLIDES);
  const [slideIdx, setSlideIdx] = useState(0);

  const [form, setForm] = useState({
    full_name: '',
    email: '',
    phone: '',
    password: '',
    confirm_password: '',
  });
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    apiFetch('/products/?page_size=24')
      .then((data) => {
        if (!active) return;
        const list = Array.isArray(data) ? data : data?.results || [];
        const valid = list
          .filter((p) => p?.display_image)
          .map((p) => ({
            id: p.id,
            name: p.name,
            price: p.price,
            category_name: p.category_name || 'Featured Product',
            image: p.display_image,
          }));
        if (valid.length > 0) {
          setSlides(valid);
          setSlideIdx(0);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (slides.length <= 1) return undefined;
    const timer = setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % slides.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [slides.length]);

  useEffect(() => {
    if (slides.length <= 1) return;
    const nextSlide = slides[(slideIdx + 1) % slides.length];
    if (nextSlide?.image) {
      const img = new Image();
      img.src = nextSlide.image;
    }
  }, [slideIdx, slides]);

  const currentSlide = slides[slideIdx % slides.length] || FALLBACK_SLIDES[0];
  const onChange = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const prevSlide = () => setSlideIdx((i) => (i - 1 + slides.length) % slides.length);
  const nextSlide = () => setSlideIdx((i) => (i + 1) % slides.length);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (isRegister && form.password !== form.confirm_password) {
      setError('Passwords do not match.');
      return;
    }
    setSubmitting(true);
    try {
      if (isRegister) {
        const user = await register(form);
        showToast(`Welcome to SHOPNEST, ${user.first_name || user.username}!`);
        navigate(next, { replace: true });
      } else {
        const user = await login(form.email, form.password);
        showToast(`Welcome back, ${user.first_name || user.username}!`);
        const isAdminNext = next.startsWith('/admin');
        const isManagerNext = next.startsWith('/manager');
        if (user.is_admin) {
          navigate(next !== '/' && !isManagerNext ? next : '/admin', { replace: true });
        } else if (user.role === 'restaurant_manager') {
          navigate(next !== '/' && !isAdminNext ? next : '/manager', { replace: true });
        } else {
          navigate(isAdminNext || isManagerNext ? '/' : next, { replace: true });
        }
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page">
      {/* Left Showcase Stage — crisp full-color rotating product card */}
      <div className="auth-visual">
        <div className="auth-ambient-orb auth-ambient-orb-1" aria-hidden="true" />
        <div className="auth-ambient-orb auth-ambient-orb-2" aria-hidden="true" />

        <div className="auth-showcase-wrap">
          <div className="auth-brand-row">
            <img src="/images/shopnest-icon.png" alt="ShopNest" className="auth-brand-icon" />
            <span className="auth-brand-name">
              SHOP<span>NEST</span>
            </span>
            <span className="auth-brand-tag">Live Store</span>
          </div>

          <div className="auth-stage-card">
            <AnimatePresence mode="wait">
              <motion.img
                key={currentSlide.id || currentSlide.image}
                src={currentSlide.image}
                alt={currentSlide.name}
                className="auth-stage-img"
                initial={{ opacity: 0, scale: 1.03 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ opacity: { duration: 0.32, ease: 'easeInOut' }, scale: { duration: 4.5, ease: 'easeOut' } }}
                onError={(e) => {
                  e.currentTarget.src = fallbackImage('product');
                }}
              />
            </AnimatePresence>

            <div className="auth-stage-scrim" />

            {slides.length > 1 && (
              <div className="auth-stage-arrows">
                <button type="button" onClick={prevSlide} aria-label="Previous product" className="auth-stage-arrow">
                  <ChevronLeft size={16} />
                </button>
                <button type="button" onClick={nextSlide} aria-label="Next product" className="auth-stage-arrow">
                  <ChevronRight size={16} />
                </button>
              </div>
            )}

            <div className="auth-stage-caption">
              <AnimatePresence mode="wait">
                <motion.div
                  key={`cap-${currentSlide.id || slideIdx}`}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.35 }}
                  style={{ minWidth: 0 }}
                >
                  <span className="auth-stage-cat">{currentSlide.category_name}</span>
                  <strong className="auth-stage-title">{currentSlide.name}</strong>
                </motion.div>
              </AnimatePresence>
              {currentSlide.price && (
                <span className="auth-stage-price tabular">{formatINR(currentSlide.price)}</span>
              )}
            </div>
          </div>

          {slides.length > 1 && (
            <div className="auth-slide-dots" aria-label="Product showcase slides">
              {slides.slice(0, 8).map((s, i) => (
                <button
                  key={s.id || i}
                  type="button"
                  aria-label={`Show ${s.name}`}
                  className={`auth-slide-dot ${slideIdx % Math.min(slides.length, 8) === i ? 'active' : ''}`}
                  onClick={() => setSlideIdx(i)}
                />
              ))}
            </div>
          )}

          <div className="auth-showcase-copy">
            <h2>Everything you shop. Every kitchen you crave.</h2>
            <div className="auth-trust-row">
              <span><Store size={14} /> 42+ Restaurants</span>
              <span><Banknote size={14} /> Cash on Delivery</span>
              <span><ShieldCheck size={14} /> Verified Vendors</span>
            </div>
          </div>
        </div>
      </div>

      {/* Right Sign-In / Register Card */}
      <div className="auth-form-side">
        <motion.div
          key={mode}
          className="auth-card"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28 }}
        >
          <div className="auth-mode-tabs">
            <Link to={`/login${next !== '/' ? `?next=${encodeURIComponent(next)}` : ''}`} className={`auth-mode-tab ${!isRegister ? 'active' : ''}`}>
              Sign In
            </Link>
            <Link to={`/register${next !== '/' ? `?next=${encodeURIComponent(next)}` : ''}`} className={`auth-mode-tab ${isRegister ? 'active' : ''}`}>
              Create Account
            </Link>
          </div>

          <h1>{isRegister ? 'Join SHOPNEST' : 'Welcome back'}</h1>
          <p className="auth-subtitle">
            {isRegister
              ? 'One account for everyday shopping and 42+ partner restaurants.'
              : 'Sign in with your email address or username to continue.'}
          </p>

          {error && <div className="alert alert-error" role="alert">{error}</div>}

          <form onSubmit={handleSubmit}>
            {isRegister && (
              <>
                <div className="field">
                  <label>Full Name</label>
                  <input className="input" value={form.full_name} onChange={onChange('full_name')} placeholder="Vishal R" required />
                </div>
                <div className="form-grid-2">
                  <div className="field">
                    <label>Email Address</label>
                    <input type="email" className="input" value={form.email} onChange={onChange('email')} placeholder="you@example.com" required />
                  </div>
                  <div className="field">
                    <label>Phone Number</label>
                    <input className="input" value={form.phone} onChange={onChange('phone')} placeholder="9876543210" required />
                  </div>
                </div>
              </>
            )}

            {!isRegister && (
              <div className="field">
                <label>Email or Username</label>
                <input
                  className="input"
                  value={form.email}
                  onChange={onChange('email')}
                  placeholder="Enter email or username"
                  required
                  autoComplete="username"
                />
              </div>
            )}

            <div className={isRegister ? 'form-grid-2' : ''}>
              <div className="field">
                <label>Password</label>
                <div style={{ position: 'relative' }}>
                  <input
                    type={showPw ? 'text' : 'password'}
                    className="input"
                    style={{ paddingRight: 42 }}
                    value={form.password}
                    onChange={onChange('password')}
                    placeholder="••••••••"
                    required
                    minLength={6}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPw((s) => !s)}
                    aria-label="Toggle password"
                    style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', border: 0, background: 'transparent', color: 'var(--muted)' }}
                  >
                    {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>
              {isRegister && (
                <div className="field">
                  <label>Confirm Password</label>
                  <input
                    type={showPw ? 'text' : 'password'}
                    className="input"
                    value={form.confirm_password}
                    onChange={onChange('confirm_password')}
                    placeholder="••••••••"
                    required
                  />
                </div>
              )}
            </div>

            <button className="btn btn-accent btn-lg" style={{ width: '100%', marginTop: 4 }} disabled={submitting}>
              {submitting ? 'Please wait...' : isRegister ? 'Create Account' : 'Sign In'}
              {!submitting && <ArrowRight size={17} />}
            </button>
          </form>
        </motion.div>
      </div>
    </div>
  );
}
