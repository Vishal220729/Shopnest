import { useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Plus, Star } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { fallbackImage, formatINR } from '../lib/api';

export default function ProductCard({ product, index = 0 }) {
  const { user } = useAuth();
  const { addToCart } = useCart();
  const navigate = useNavigate();
  const [added, setAdded] = useState(false);

  const handleAdd = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      navigate('/login?next=/products');
      return;
    }
    const ok = await addToCart('product', product.id, 1, product.name);
    if (ok) {
      setAdded(true);
      setTimeout(() => setAdded(false), 1400);
    }
  };

  return (
    <motion.article
      className="card"
      initial={{ opacity: 1, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -6, transition: { type: 'spring', stiffness: 360, damping: 22 } }}
      transition={{ duration: 0.25, delay: Math.min(index * 0.03, 0.14) }}
    >
      <Link to={`/products/${product.id}`} className="card-media">
        <img
          src={product.display_image || fallbackImage('product')}
          alt={product.name}
          loading="lazy"
          onError={(e) => {
            e.currentTarget.src = fallbackImage('product');
          }}
        />
        {product.discount_percent > 0 ? (
          <span className="card-badge accent">−{product.discount_percent}%</span>
        ) : product.featured ? (
          <span className="card-badge dark">Featured</span>
        ) : null}
      </Link>
      <div className="card-body">
        <div className="card-meta">
          <span>{product.brand || product.category_name || 'Collection'}</span>
          <span className="rating-pill">
            <Star size={13} fill="#c24124" color="#c24124" /> {product.rating}
          </span>
        </div>
        <Link to={`/products/${product.id}`}>
          <h3 className="card-title">{product.name}</h3>
        </Link>
        <p className="card-desc">{product.description}</p>
        <div className="card-footer">
          <div className="price-block">
            <span className="price">{formatINR(product.price)}</span>
            {product.original_price && Number(product.original_price) > Number(product.price) && (
              <span className="price-old">{formatINR(product.original_price)}</span>
            )}
          </div>
          <motion.button
            whileTap={{ scale: 0.92 }}
            className={`btn btn-sm ${added ? 'btn-accent' : 'btn-primary'}`}
            onClick={handleAdd}
            disabled={product.stock < 1}
          >
            {product.stock < 1 ? (
              'Sold out'
            ) : added ? (
              <>
                <Check size={14} /> Added
              </>
            ) : (
              <>
                <Plus size={14} /> Add
              </>
            )}
          </motion.button>
        </div>
      </div>
    </motion.article>
  );
}
