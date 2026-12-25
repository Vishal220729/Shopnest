import { useState } from 'react';
import { MotionConfig } from 'framer-motion';
import { Route, Routes, useLocation } from 'react-router-dom';
import BackToTop from './components/BackToTop';
import CartDrawer from './components/CartDrawer';
import Footer from './components/Footer';
import LocationModal from './components/LocationModal';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import ScrollProgress from './components/ScrollProgress';
import Toast from './components/Toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { LocationProvider } from './context/LocationContext';
import AboutPage from './pages/AboutPage';
import AdminPage from './pages/AdminPage';
import AuthPage from './pages/AuthPage';
import CheckoutPage from './pages/CheckoutPage';
import ContactPage from './pages/ContactPage';
import HomePage from './pages/HomePage';
import IntroPage from './pages/IntroPage';
import ManagerPage from './pages/ManagerPage';
import OrdersPage from './pages/OrdersPage';
import ProductDetailPage from './pages/ProductDetailPage';
import ProductsPage from './pages/ProductsPage';
import ProfilePage from './pages/ProfilePage';
import RestaurantDetailPage from './pages/RestaurantDetailPage';
import RestaurantsPage from './pages/RestaurantsPage';

function AnimatedRoutes() {
  const location = useLocation();
  const { user, loading } = useAuth();
  const [introDismissed, setIntroDismissed] = useState(
    () => sessionStorage.getItem('shopnest_intro_seen') === '1'
  );

  const isPortal = location.pathname.startsWith('/admin') || location.pathname.startsWith('/manager');
  const isExplicitIntro = location.pathname === '/intro';
  const showIntroOnHome = location.pathname === '/' && !loading && !user && !introDismissed;
  const hideChrome = isPortal || isExplicitIntro || showIntroOnHome;

  const handleEnterStore = () => {
    sessionStorage.setItem('shopnest_intro_seen', '1');
    setIntroDismissed(true);
  };

  return (
    <>
      {!hideChrome && <ScrollProgress />}
      {!hideChrome && <Navbar />}
      <main style={{ minHeight: hideChrome ? '100vh' : 'calc(100vh - 74px)' }}>
        <Routes location={location}>
              <Route
                path="/"
                element={
                  showIntroOnHome ? <IntroPage onEnterStore={handleEnterStore} /> : <HomePage />
                }
              />
              <Route path="/intro" element={<IntroPage onEnterStore={handleEnterStore} />} />
              <Route path="/products" element={<ProductsPage />} />
              <Route path="/products/:id" element={<ProductDetailPage />} />
              <Route path="/restaurants" element={<RestaurantsPage />} />
              <Route path="/restaurants/:id" element={<RestaurantDetailPage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/login" element={<AuthPage mode="login" />} />
              <Route path="/register" element={<AuthPage mode="register" />} />
              <Route path="/checkout" element={<ProtectedRoute><CheckoutPage /></ProtectedRoute>} />
              <Route path="/orders" element={<ProtectedRoute><OrdersPage /></ProtectedRoute>} />
              <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
              <Route path="/admin" element={<ProtectedRoute adminOnly><AdminPage /></ProtectedRoute>} />
              <Route path="/manager" element={<ProtectedRoute managerOrAdmin><ManagerPage /></ProtectedRoute>} />
              <Route path="*" element={<HomePage />} />
            </Routes>
      </main>
      {!hideChrome && <Footer />}
      {!hideChrome && <BackToTop />}
      {!hideChrome && <CartDrawer />}
      {!hideChrome && <LocationModal />}
      <Toast />
    </>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <AuthProvider>
        <LocationProvider>
          <CartProvider>
            <AnimatedRoutes />
          </CartProvider>
        </LocationProvider>
      </AuthProvider>
    </MotionConfig>
  );
}
