import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Banknote, CheckCircle2, Clock, Package, ShoppingCart, Store } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { matchKnownCity, useLocationCity } from '../context/LocationContext';
import { apiFetch, fallbackImage, formatINR } from '../services/api';

export default function CheckoutPage() {
  const { user, refreshUser } = useAuth();
  const { cart, fetchCart, showToast } = useCart();
  const { city: activeCity, area: activeArea, coords: activeCoords, setLocation } = useLocationCity();
  const navigate = useNavigate();
  const idemKey = useRef(`ord-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`);

  const [addresses, setAddresses] = useState([]);
  const [form, setForm] = useState({
    full_name: user?.full_name || '',
    phone: user?.phone || '',
    address: user?.default_address || activeArea || '',
    city: activeCity || user?.city || 'Coimbatore',
    pincode: user?.pincode || '',
    notes: '',
    payment_method: 'Cash on Delivery',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [placedOrders, setPlacedOrders] = useState([]);

  useEffect(() => {
    apiFetch('/addresses/').then(setAddresses).catch(() => {});
  }, []);

  const applyAddress = (a) => {
    setForm((f) => ({
      ...f,
      full_name: a.full_name,
      phone: a.phone,
      address: a.address_line,
      city: a.city,
      pincode: a.pincode,
    }));
  };

  const onChange = (k) => (e) => {
    const val = e.target.value;
    setForm((f) => ({ ...f, [k]: val }));
    if (k === 'city') {
      const matched = matchKnownCity(val);
      if (matched && matched !== activeCity) {
        setLocation(matched, activeArea, { coords: null, source: 'manual' });
      }
    }
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const sendCoords =
        activeCoords && matchKnownCity(form.city) === matchKnownCity(activeCity);
      const res = await apiFetch('/orders/', {
        method: 'POST',
        body: {
          ...form,
          ...(sendCoords ? { user_lat: activeCoords.lat, user_lng: activeCoords.lng } : {}),
          idempotency_key: idemKey.current,
        },
      });
      const list = res.orders || [res];
      setPlacedOrders(list);
      await fetchCart();
      await refreshUser();
      showToast(`${list.length} ${list.length === 1 ? 'order' : 'orders'} placed!`);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (placedOrders.length > 0) {
    return (
      <div className="container section-pad">
        <motion.div className="panel" style={{ maxWidth: 660, margin: '0 auto', textAlign: 'center', padding: 44 }} initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }}>
          <div style={{ width: 64, height: 64, borderRadius: '50%', background: 'var(--veg-soft)', color: 'var(--veg)', display: 'grid', placeItems: 'center', margin: '0 auto 16px' }}>
            <CheckCircle2 size={34} />
          </div>
          <span className="eyebrow">Order Confirmed</span>
          <h1 style={{ fontSize: '2.1rem', fontWeight: 800, color: 'var(--navy)', margin: '8px 0 8px' }}>
            {placedOrders.length === 1 ? 'Order Placed Successfully!' : `${placedOrders.length} Separate Orders Placed!`}
          </h1>
          <p style={{ color: 'var(--ink-secondary)', margin: '0 0 22px' }}>
            Your order is confirmed. Pay on delivery via <strong>{placedOrders[0].payment_method}</strong>.
          </p>
          <div style={{ display: 'grid', gap: 10, textAlign: 'left', marginBottom: 24 }}>
            {placedOrders.map((o) => (
              <div key={o.id} style={{ padding: 14, borderRadius: 12, border: '1px solid var(--border)', background: 'var(--bg)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <strong style={{ color: 'var(--navy)' }}>{o.order_number}</strong>
                  <div style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>
                    {o.order_type === 'restaurant' ? `Restaurant: ${o.restaurant_name}` : 'SHOPNEST Product Order'} · {o.items.length} item(s)
                  </div>
                </div>
                <strong className="tabular" style={{ color: 'var(--accent)' }}>{formatINR(o.total)}</strong>
              </div>
            ))}
          </div>
          <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to="/orders" className="btn btn-primary btn-lg">View My Orders</Link>
            <Link to="/" className="btn btn-outline btn-lg">Continue Shopping</Link>
          </div>
        </motion.div>
      </div>
    );
  }

  if (cart.items.length === 0) {
    return (
      <div className="container section-pad">
        <div className="empty-state">
          <ShoppingCart size={38} color="var(--muted)" />
          <h3>Your cart is empty</h3>
          <p>Add products or restaurant dishes before proceeding to checkout.</p>
          <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
            <button className="btn btn-primary" onClick={() => navigate('/products')}>Products</button>
            <button className="btn btn-accent" onClick={() => navigate('/restaurants')}>Restaurants</button>
          </div>
        </div>
      </div>
    );
  }

  const productItems = cart.product_items || [];
  const restGroups = cart.restaurant_groups || [];

  return (
    <div>
      <section className="page-hero">
        <div className="container">
          <span className="eyebrow">Cash on Delivery · No Online Payment</span>
          <h1>Checkout</h1>
          <p>Restaurant dishes are automatically split into separate kitchen orders. Pay on delivery or later.</p>
        </div>
      </section>

      <div className="container section-pad">
        <form className="checkout-grid" onSubmit={handlePlaceOrder}>
          <div className="panel">
            <h2 style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--navy)', margin: '0 0 16px' }}>Delivery Information</h2>
            {error && <div className="alert alert-error">{error}</div>}

            {addresses.length > 0 && (
              <div style={{ marginBottom: 18 }}>
                <small style={{ fontWeight: 700, color: 'var(--muted)', display: 'block', marginBottom: 8 }}>Saved Addresses</small>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {addresses.map((a) => (
                    <button key={a.id} type="button" className="btn btn-outline btn-sm" onClick={() => applyAddress(a)}>
                      {a.label}: {a.city}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="form-grid-2">
              <div className="field"><label>Full Name</label><input className="input" value={form.full_name} onChange={onChange('full_name')} required /></div>
              <div className="field"><label>Phone Number</label><input className="input" value={form.phone} onChange={onChange('phone')} required /></div>
            </div>
            <div className="field"><label>Street Address / Flat / Landmark</label><input className="input" value={form.address} onChange={onChange('address')} required /></div>
            <div className="form-grid-2">
              <div className="field"><label>City</label><input className="input" value={form.city} onChange={onChange('city')} required /></div>
              <div className="field"><label>Pincode</label><input className="input" value={form.pincode} onChange={onChange('pincode')} required /></div>
            </div>
            <div className="field"><label>Order Notes (optional)</label><textarea className="textarea" value={form.notes} onChange={onChange('notes')} placeholder="Delivery instructions, spice preference, etc." /></div>

            <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--navy)', margin: '20px 0 12px' }}>Payment Option (Offline Only)</h3>
            <div style={{ display: 'grid', gap: 10 }}>
              {[
                { key: 'Cash on Delivery', icon: Banknote, desc: 'Pay in cash when your order arrives at your doorstep.' },
                { key: 'Pay Later', icon: Clock, desc: 'Confirm your order now and settle payment directly upon delivery.' },
                { key: 'Pay at Pickup', icon: Store, desc: 'Collect your order in person and pay at the counter.' },
              ].map((opt) => (
                <label key={opt.key} className={`cod-option ${form.payment_method === opt.key ? 'selected' : ''}`}>
                  <input type="radio" name="payment_method" checked={form.payment_method === opt.key} onChange={() => setForm((f) => ({ ...f, payment_method: opt.key }))} style={{ marginTop: 4 }} />
                  <opt.icon size={20} color="var(--accent)" />
                  <div>
                    <strong style={{ display: 'block', color: 'var(--navy)' }}>{opt.key}</strong>
                    <small style={{ color: 'var(--muted)' }}>{opt.desc}</small>
                  </div>
                </label>
              ))}
            </div>
          </div>

          <div className="panel" style={{ position: 'sticky', top: 92 }}>
            <h2 style={{ fontSize: '1.3rem', fontWeight: 800, color: 'var(--navy)', margin: '0 0 12px' }}>
              Order Summary ({cart.order_count_preview} {cart.order_count_preview === 1 ? 'Order' : 'Orders'})
            </h2>

            {productItems.length > 0 && (
              <div style={{ marginBottom: 14 }}>
                <div className="cart-group-header">
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}><Package size={13} color="var(--accent)" /> Product Order</span>
                  <span className="tabular">{formatINR(cart.product_subtotal)}</span>
                </div>
                {productItems.map((i) => (
                  <div key={i.id} style={{ display: 'flex', gap: 10, padding: '8px 0', borderBottom: '1px solid var(--border)', alignItems: 'center' }}>
                    <img src={i.display_image || fallbackImage('product')} alt={i.name} style={{ width: 42, height: 42, borderRadius: 8, objectFit: 'cover' }} />
                    <div style={{ flex: 1, minWidth: 0 }}><strong style={{ fontSize: '0.84rem', display: 'block' }}>{i.name}</strong><small style={{ color: 'var(--muted)' }}>Qty {i.quantity}</small></div>
                    <strong className="tabular" style={{ fontSize: '0.84rem' }}>{formatINR(i.line_total)}</strong>
                  </div>
                ))}
              </div>
            )}

            {restGroups.map((g) => (
              <div key={g.restaurant_id} style={{ marginBottom: 14 }}>
                <div className="cart-group-header">
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}><Store size={13} color="var(--accent)" /> {g.restaurant_name}</span>
                  <span className="tabular">{formatINR(g.subtotal)}</span>
                </div>
                {g.items.map((i) => (
                  <div key={i.id} style={{ display: 'flex', gap: 10, padding: '8px 0', borderBottom: '1px solid var(--border)', alignItems: 'center' }}>
                    <img src={i.display_image || fallbackImage('dish')} alt={i.name} style={{ width: 42, height: 42, borderRadius: 8, objectFit: 'cover' }} />
                    <div style={{ flex: 1, minWidth: 0 }}><strong style={{ fontSize: '0.84rem', display: 'block' }}>{i.name}</strong><small style={{ color: 'var(--muted)' }}>Qty {i.quantity}</small></div>
                    <strong className="tabular" style={{ fontSize: '0.84rem' }}>{formatINR(i.line_total)}</strong>
                  </div>
                ))}
              </div>
            ))}

            <div className="summary-row"><span>Combined Subtotal</span><span className="tabular">{formatINR(cart.subtotal)}</span></div>
            <div className="summary-row"><span>Delivery Fees</span><span className="tabular">{Number(cart.delivery_fee) === 0 ? 'Free' : formatINR(cart.delivery_fee)}</span></div>
            <div className="summary-row total"><span>Grand Total</span><span className="tabular">{formatINR(cart.total)}</span></div>

            <button className="btn btn-accent btn-lg" style={{ width: '100%', marginTop: 14 }} disabled={submitting}>
              {submitting ? 'Placing Orders...' : `Place Order · ${formatINR(cart.total)}`}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
