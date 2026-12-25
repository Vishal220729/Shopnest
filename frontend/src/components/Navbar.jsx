import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, LogOut, MapPin, Menu, Package, Search, ShieldCheck, ShoppingCart, Store, User, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useLocationCity } from '../context/LocationContext';

const LINKS = [
  { to: '/', label: 'Home' },
  { to: '/products', label: 'Products' },
  { to: '/restaurants', label: 'Restaurants' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
];

export default function Navbar() {
  const { user, logout } = useAuth();
  const { cart, setDrawerOpen } = useCart();
  const { city, area, setModalOpen } = useLocationCity();
  const location = useLocation();
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userMenu, setUserMenu] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setUserMenu(false);
  }, [location.pathname]);

  const isAuthPage = location.pathname === '/login' || location.pathname === '/register';

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  return (
    <>
      <header className={`navbar ${scrolled ? 'scrolled' : ''}`}>
        <div className="nav-inner">
          <Link to="/" className="brand">
            <img
              src="/images/shopnest-icon.png"
              alt="ShopNest"
              className="brand-logo-img"
            />
            <span>
              SHOP<span className="brand-dot">NEST</span>
            </span>
          </Link>

          <button
            type="button"
            onClick={() => setModalOpen(true)}
            title="Change delivery location"
            className="nav-loc-btn"
          >
            <MapPin size={14} color="var(--accent)" />
            <span className="nav-loc-label">
              {area ? `${area}, ${city}` : city}
            </span>
            <ChevronDown size={13} color="var(--muted)" />
          </button>

          <nav className="nav-links" aria-label="Primary navigation">
            {LINKS.map((link) => {
              const isActive =
                link.to === '/' ? location.pathname === '/' : location.pathname.startsWith(link.to);
              return (
                <NavLink key={link.to} to={link.to} className={`nav-link ${isActive ? 'active' : ''}`}>
                  {isActive && (
                    <motion.span
                      layoutId="nav-active-pill"
                      className="nav-pill"
                      transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                    />
                  )}
                  {link.label}
                </NavLink>
              );
            })}
            {user?.is_admin && (
              <NavLink to="/admin" className={`nav-link ${location.pathname.startsWith('/admin') ? 'active' : ''}`}>
                Admin
              </NavLink>
            )}
            {user?.role === 'restaurant_manager' && (
              <NavLink to="/manager" className={`nav-link ${location.pathname.startsWith('/manager') ? 'active' : ''}`}>
                Manager
              </NavLink>
            )}
          </nav>

          <div className="nav-actions">
            <Link to="/products" className="icon-btn nav-search-icon" title="Search products" aria-label="Search products">
              <Search size={16} />
            </Link>
            {user ? (
              <div style={{ position: 'relative' }}>
                <button className="user-menu-btn" onClick={() => setUserMenu((v) => !v)} aria-label="Account menu">
                  <span className="avatar-circle">{(user.first_name || user.username)[0]}</span>
                  <span style={{ maxWidth: 74, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {user.first_name || user.username}
                  </span>
                </button>
                <AnimatePresence>
                  {userMenu && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 6, scale: 0.96 }}
                      transition={{ duration: 0.15 }}
                      style={{
                        position: 'absolute',
                        right: 0,
                        top: 48,
                        width: 230,
                        background: '#fff',
                        border: '1px solid var(--border)',
                        borderRadius: 12,
                        boxShadow: 'var(--shadow-md)',
                        padding: 8,
                        zIndex: 80,
                      }}
                    >
                      <div style={{ padding: '8px 12px 10px', borderBottom: '1px solid var(--border)', marginBottom: 6 }}>
                        <strong style={{ display: 'block', fontSize: '0.88rem', color: 'var(--navy)' }}>{user.full_name}</strong>
                        <small style={{ color: 'var(--muted)', fontSize: '0.75rem' }}>{user.email}</small>
                      </div>
                      <Link to="/profile" className="btn btn-ghost btn-sm" style={{ width: '100%', justifyContent: 'flex-start' }}>
                        <User size={15} /> Profile &amp; Addresses
                      </Link>
                      <Link to="/orders" className="btn btn-ghost btn-sm" style={{ width: '100%', justifyContent: 'flex-start' }}>
                        <Package size={15} /> My Orders
                      </Link>
                      {user.is_admin && (
                        <Link to="/admin" className="btn btn-ghost btn-sm" style={{ width: '100%', justifyContent: 'flex-start' }}>
                          <ShieldCheck size={15} /> Admin Dashboard
                        </Link>
                      )}
                      {user.role === 'restaurant_manager' && (
                        <Link to="/manager" className="btn btn-ghost btn-sm" style={{ width: '100%', justifyContent: 'flex-start' }}>
                          <Store size={15} /> Manager Portal
                        </Link>
                      )}
                      <button
                        onClick={handleLogout}
                        className="btn btn-ghost btn-sm"
                        style={{ width: '100%', justifyContent: 'flex-start', color: 'var(--nonveg)' }}
                      >
                        <LogOut size={15} /> Logout
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <div style={{ display: 'flex', gap: 6 }}>
                <Link to="/login" className="btn btn-outline btn-sm">Login</Link>
                <Link to="/register" className="btn btn-primary btn-sm nav-register-btn">
                  Register
                </Link>
              </div>
            )}

            {!isAuthPage && (
              <button className="cart-trigger" onClick={() => setDrawerOpen(true)} aria-label="Open cart">
                <ShoppingCart size={16} />
                <motion.span
                  key={cart.count}
                  initial={{ scale: 0.7 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 500, damping: 20 }}
                  className="cart-badge tabular"
                >
                  {cart.count}
                </motion.span>
              </button>
            )}

            <button className="icon-btn mobile-menu-btn" onClick={() => setMobileOpen(true)} aria-label="Open menu">
              <Menu size={18} />
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div className="backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setMobileOpen(false)} />
            <motion.div
              className="drawer"
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', stiffness: 360, damping: 36 }}
              style={{ width: 290 }}
            >
              <div className="drawer-header">
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <img src="/images/shopnest-icon.png" alt="ShopNest" className="brand-logo-img" style={{ width: 32, height: 32 }} />
                  <h3 style={{ margin: 0 }}>SHOPNEST</h3>
                </div>
                <button className="icon-btn" onClick={() => setMobileOpen(false)} aria-label="Close menu">
                  <X size={18} />
                </button>
              </div>
              <div className="drawer-body" style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {LINKS.map((l) => (
                  <Link key={l.to} to={l.to} className="btn btn-ghost" style={{ justifyContent: 'flex-start' }}>{l.label}</Link>
                ))}
                {user && <Link to="/orders" className="btn btn-ghost" style={{ justifyContent: 'flex-start' }}>My Orders</Link>}
                {user && <Link to="/profile" className="btn btn-ghost" style={{ justifyContent: 'flex-start' }}>Profile</Link>}
                {user?.is_admin && <Link to="/admin" className="btn btn-ghost" style={{ justifyContent: 'flex-start' }}>Admin Dashboard</Link>}
                {user?.role === 'restaurant_manager' && <Link to="/manager" className="btn btn-ghost" style={{ justifyContent: 'flex-start' }}>Manager Portal</Link>}
                {!user && (
                  <>
                    <Link to="/login" className="btn btn-outline" style={{ marginTop: 12 }}>Login</Link>
                    <Link to="/register" className="btn btn-accent">Register</Link>
                  </>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
