import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Eye, EyeOff, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function AuthModal({ open, initialMode = 'login', onClose, onGuestContinue }) {
  const [mode, setMode] = useState(initialMode);
  const isRegister = mode === 'register';
  const { login, register } = useAuth();
  const { showToast } = useCart();
  const navigate = useNavigate();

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
    if (open) {
      setMode(initialMode);
      setError('');
      setSubmitting(false);
    }
  }, [open, initialMode]);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const onChange = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (isRegister && form.password !== form.confirm_password) {
      setError('Passwords do not match.');
      return;
    }
    setSubmitting(true);
    try {
      sessionStorage.setItem('shopnest_intro_seen', '1');
      if (isRegister) {
        const user = await register(form);
        showToast(`Welcome to SHOPNEST, ${user.first_name || user.username}!`);
        onClose?.();
        navigate('/', { replace: true });
      } else {
        const user = await login(form.email, form.password);
        showToast(`Welcome back, ${user.first_name || user.username}!`);
        onClose?.();
        if (user.is_admin) {
          navigate('/admin', { replace: true });
        } else if (user.role === 'restaurant_manager') {
          navigate('/manager', { replace: true });
        } else {
          navigate('/', { replace: true });
        }
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="auth-modal-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          onClick={onClose}
        >
          <motion.div
            className="auth-modal-card"
            role="dialog"
            aria-modal="true"
            aria-label={isRegister ? 'Create ShopNest account' : 'Sign in to ShopNest'}
            initial={{ opacity: 0, scale: 0.94, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 12 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="auth-modal-close"
              onClick={onClose}
              aria-label="Close popup"
            >
              <X size={18} />
            </button>

            <div className="auth-modal-brand">
              <img src="/images/shopnest-icon.png" alt="ShopNest" className="auth-brand-icon" style={{ width: 38, height: 38 }} />
              <div>
                <div style={{ fontWeight: 800, fontSize: '1.08rem', color: 'var(--navy)', lineHeight: 1.15 }}>
                  SHOP<span style={{ color: 'var(--accent)' }}>NEST</span>
                </div>
                <div style={{ fontSize: '0.74rem', color: 'var(--muted)' }}>
                  {isRegister ? 'Create your account to explore' : 'Sign in to start exploring'}
                </div>
              </div>
            </div>

            <div className="auth-mode-tabs" style={{ marginBottom: 18 }}>
              <button
                type="button"
                className={`auth-mode-tab ${!isRegister ? 'active' : ''}`}
                style={{ border: 0, background: !isRegister ? '#fff' : 'transparent' }}
                onClick={() => { setMode('login'); setError(''); }}
              >
                Sign In
              </button>
              <button
                type="button"
                className={`auth-mode-tab ${isRegister ? 'active' : ''}`}
                style={{ border: 0, background: isRegister ? '#fff' : 'transparent' }}
                onClick={() => { setMode('register'); setError(''); }}
              >
                Create Account
              </button>
            </div>

            {error && <div className="alert alert-error" role="alert" style={{ marginBottom: 14 }}>{error}</div>}

            <form onSubmit={handleSubmit}>
              {isRegister && (
                <>
                  <div className="field">
                    <label>Full Name</label>
                    <input
                      className="input"
                      value={form.full_name}
                      onChange={onChange('full_name')}
                      placeholder="Your full name"
                      required
                    />
                  </div>
                  <div className="form-grid-2">
                    <div className="field">
                      <label>Email Address</label>
                      <input
                        type="email"
                        className="input"
                        value={form.email}
                        onChange={onChange('email')}
                        placeholder="you@example.com"
                        required
                      />
                    </div>
                    <div className="field">
                      <label>Phone Number</label>
                      <input
                        className="input"
                        value={form.phone}
                        onChange={onChange('phone')}
                        placeholder="9876543210"
                        required
                      />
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
                      style={{ paddingRight: 40 }}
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
                      style={{
                        position: 'absolute',
                        right: 10,
                        top: '50%',
                        transform: 'translateY(-50%)',
                        border: 0,
                        background: 'transparent',
                        color: 'var(--muted)',
                      }}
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

              <button
                className="btn btn-accent btn-lg"
                style={{ width: '100%', marginTop: 4 }}
                disabled={submitting}
              >
                {submitting ? 'Please wait...' : isRegister ? 'Create Account & Explore' : 'Sign In & Explore'}
                {!submitting && <ArrowRight size={17} />}
              </button>
            </form>

            {onGuestContinue && (
              <div style={{ textAlign: 'center', marginTop: 14 }}>
                <button
                  type="button"
                  onClick={onGuestContinue}
                  style={{
                    border: 0,
                    background: 'transparent',
                    color: 'var(--muted)',
                    fontSize: '0.82rem',
                    fontWeight: 600,
                    textDecoration: 'underline',
                    textUnderlineOffset: 3,
                  }}
                >
                  Continue browsing as Guest
                </button>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
