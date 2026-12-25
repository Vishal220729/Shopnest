import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Check, Minus, Plus, ShieldCheck, ShoppingBag, Star, Truck } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import ProductCard from '../components/ProductCard';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { apiFetch, fallbackImage, formatINR } from '../lib/api';

export default function ProductDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const { addToCart, setDrawerOpen } = useCart();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [qty, setQty] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setLoading(true);
    setQty(1);
    apiFetch(`/products/${id}/`)
      .then((res) => {
        setProduct(res.product);
        setRelated(res.related || []);
      })
      .catch(() => setProduct(null))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="container section-pad">
        <div className="skeleton" style={{ height: 460, borderRadius: 24 }} />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="container section-pad">
        <div className="empty-state">
          <h3>Product not found</h3>
          <p>This item may have been removed by an administrator.</p>
          <Link to="/products" className="btn btn-primary">
            Back to Products
          </Link>
        </div>
      </div>
    );
  }

  const handleAdd = async (openBag = false) => {
    if (!user) {
      navigate(`/login?next=/products/${product.id}`);
      return;
    }
    const ok = await addToCart('product', product.id, qty, product.name);
    if (ok && openBag) setDrawerOpen(true);
  };

  const specs = Object.entries(product.specs || {});

  return (
    <div className="container" style={{ paddingTop: 32, paddingBottom: 72 }}>
      <Link
        to="/products"
        style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: '0.88rem', fontWeight: 600, color: 'var(--ink-secondary)', marginBottom: 24 }}
      >
        <ArrowLeft size={16} /> Back to Products
      </Link>

      <div className="detail-grid">
        <motion.div
          className="detail-image-box"
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.45 }}
        >
          <img
            src={product.display_image || fallbackImage('product')}
            alt={product.name}
            onError={(e) => {
              e.currentTarget.src = fallbackImage('product');
            }}
          />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.08 }}
        >
          <span className="eyebrow">{product.brand || product.category_name}</span>
          <h1 className="display-font" style={{ fontSize: 'clamp(2rem, 3.6vw, 2.8rem)', fontWeight: 500, margin: '10px 0 12px', lineHeight: 1.1 }}>
            {product.name}
          </h1>

          <div style={{ display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap', marginBottom: 20 }}>
            <span className="rating-pill" style={{ fontSize: '0.9rem' }}>
              <Star size={15} fill="#c24124" color="#c24124" /> {product.rating} ({product.reviews_count} reviews)
            </span>
            <span
              className="status-pill"
              style={{
                background: product.stock > 0 ? 'var(--veg-soft)' : '#fee2e2',
                color: product.stock > 0 ? 'var(--veg)' : 'var(--nonveg)',
              }}
            >
              <Check size={13} /> {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'baseline', gap: 12, marginBottom: 20 }}>
            <strong className="tabular" style={{ fontSize: '2rem', fontWeight: 700 }}>
              {formatINR(product.price)}
            </strong>
            {product.original_price && Number(product.original_price) > Number(product.price) && (
              <>
                <span className="price-old" style={{ fontSize: '1.1rem' }}>
                  {formatINR(product.original_price)}
                </span>
                <span className="status-pill" style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}>
                  Save {product.discount_percent}%
                </span>
              </>
            )}
          </div>

          <p style={{ color: 'var(--ink-secondary)', fontSize: '0.98rem', lineHeight: 1.7, marginBottom: 26 }}>
            {product.description}
          </p>

          <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap', marginBottom: 28 }}>
            <div className="qty-control" style={{ height: 48 }}>
              <button onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="Decrease quantity">
                <Minus size={15} />
              </button>
              <span style={{ minWidth: 36 }}>{qty}</span>
              <button
                onClick={() => setQty((q) => Math.min(product.stock || 1, q + 1))}
                aria-label="Increase quantity"
              >
                <Plus size={15} />
              </button>
            </div>
            <button
              className="btn btn-primary btn-lg"
              style={{ flex: 1, minWidth: 180 }}
              disabled={product.stock < 1}
              onClick={() => handleAdd(false)}
            >
              <ShoppingBag size={18} /> Add to Bag
            </button>
            <button
              className="btn btn-accent btn-lg"
              disabled={product.stock < 1}
              onClick={() => handleAdd(true)}
            >
              Order Now
            </button>
          </div>

          <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap', padding: '16px 0', borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)', fontSize: '0.86rem', color: 'var(--ink-secondary)' }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}>
              <Truck size={16} color="var(--accent)" /> Free delivery above ₹499
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}>
              <ShieldCheck size={16} color="var(--veg)" /> Cash on Delivery available
            </span>
          </div>

          {specs.length > 0 && (
            <div className="spec-grid">
              {specs.map(([k, v]) => (
                <div key={k} className="spec-item">
                  <small>{k}</small>
                  <strong>{String(v)}</strong>
                </div>
              ))}
            </div>
          )}
        </motion.div>
      </div>

      {related.length > 0 && (
        <section style={{ marginTop: 84 }}>
          <div className="section-header">
            <div>
              <span className="eyebrow">You May Also Like</span>
              <h2>Related Products</h2>
            </div>
          </div>
          <div className="product-grid">
            {related.map((p, idx) => (
              <ProductCard key={p.id} product={p} index={idx} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
