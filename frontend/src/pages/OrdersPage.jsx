import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Banknote, MapPin, Package, Store } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { apiFetch, fallbackImage, formatINR } from '../services/api';

function statusClass(status) {
  const s = (status || '').toLowerCase();
  if (s === 'confirmed' || s === 'processing') return 'status-confirmed';
  if (s === 'preparing' || s === 'shipped') return 'status-preparing';
  if (s.includes('out')) return 'status-out';
  if (s === 'delivered') return 'status-delivered';
  if (s === 'cancelled') return 'status-cancelled';
  return 'status-pending';
}

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const { showToast } = useCart();

  const loadOrders = () => {
    setLoading(true);
    apiFetch('/orders/')
      .then(setOrders)
      .catch(() => setOrders([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const handleCancel = async (orderId) => {
    if (!window.confirm('Cancel this order?')) return;
    try {
      await apiFetch(`/orders/${orderId}/cancel/`, { method: 'POST' });
      showToast('Order cancelled');
      loadOrders();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <div>
      <section className="page-hero">
        <div className="container">
          <span className="eyebrow">Order Tracking</span>
          <h1>My Orders</h1>
          <p>Product and restaurant orders are tracked separately with real-time delivery status updates.</p>
        </div>
      </section>

      <div className="container section-pad">
        {loading ? (
          <div className="skeleton" style={{ height: 220, borderRadius: 16 }} />
        ) : orders.length === 0 ? (
          <div className="empty-state">
            <Package size={38} color="var(--muted)" />
            <h3>No orders yet</h3>
            <p>Start shopping products or ordering from our 42+ partner restaurants.</p>
            <Link to="/products" className="btn btn-accent">Shop Now</Link>
          </div>
        ) : (
          <div style={{ display: 'grid', gap: 18 }}>
            {orders.map((order, idx) => (
              <motion.article
                key={order.id}
                className="panel"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.04 }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 14, flexWrap: 'wrap', paddingBottom: 14, borderBottom: '1px solid var(--border)' }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                      <strong style={{ fontSize: '1.12rem', color: 'var(--navy)' }}>{order.order_number}</strong>
                      <span className={`status-pill ${statusClass(order.status)}`}>{order.status}</span>
                      <span className="status-pill" style={{ background: 'var(--bg-alt)', color: 'var(--navy)' }}>
                        {order.order_type === 'restaurant' ? (
                          <><Store size={12} /> {order.restaurant_name || 'Restaurant Order'}</>
                        ) : (
                          <><Package size={12} /> Product Order</>
                        )}
                      </span>
                    </div>
                    <small style={{ color: 'var(--muted)' }}>
                      {new Date(order.created_at).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}
                    </small>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <strong className="tabular" style={{ display: 'block', fontSize: '1.2rem', color: 'var(--navy)' }}>{formatINR(order.total)}</strong>
                    <small style={{ color: 'var(--ink-secondary)', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                      <Banknote size={13} /> {order.payment_method} · {order.payment_status}
                    </small>
                  </div>
                </div>

                <div style={{ display: 'grid', gap: 10, padding: '14px 0' }}>
                  {order.items.map((item) => (
                    <div key={item.id} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <img src={item.image_url || fallbackImage(item.item_type)} alt={item.name} style={{ width: 48, height: 48, borderRadius: 9, objectFit: 'cover' }} />
                      <div style={{ flex: 1 }}>
                        <strong style={{ display: 'block', fontSize: '0.9rem', color: 'var(--navy)' }}>{item.name}</strong>
                        <small style={{ color: 'var(--muted)' }}>{item.subtitle} · Qty {item.quantity} × {formatINR(item.unit_price)}</small>
                      </div>
                      <strong className="tabular">{formatINR(item.line_total)}</strong>
                    </div>
                  ))}
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap', paddingTop: 12, borderTop: '1px solid var(--border)', fontSize: '0.84rem', color: 'var(--ink-secondary)' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <MapPin size={14} color="var(--accent)" /> {order.full_name} · {order.address}, {order.city} – {order.pincode} ({order.phone})
                  </span>
                  {['Pending', 'Placed', 'Confirmed'].includes(order.status) && (
                    <button className="btn btn-danger btn-sm" onClick={() => handleCancel(order.id)}>Cancel Order</button>
                  )}
                </div>
              </motion.article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
