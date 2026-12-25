import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  ClipboardList,
  Clock,
  LogOut,
  MapPin,
  Pencil,
  Plus,
  Star,
  Store,
  Trash2,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { apiFetch, fallbackImage, formatINR, isLogoAsset } from '../services/api';

const STATUS_LIST = ['Pending', 'Confirmed', 'Preparing', 'Out for Delivery', 'Delivered', 'Cancelled'];

function statusClass(status) {
  const s = (status || '').toLowerCase();
  if (s === 'confirmed' || s === 'processing') return 'status-confirmed';
  if (s === 'preparing' || s === 'shipped') return 'status-preparing';
  if (s.includes('out')) return 'status-out';
  if (s === 'delivered') return 'status-delivered';
  if (s === 'cancelled') return 'status-cancelled';
  return 'status-pending';
}

export default function ManagerPage() {
  const { user, logout } = useAuth();
  const { showToast } = useCart();
  const navigate = useNavigate();

  const [tab, setTab] = useState('restaurant');
  const [restaurant, setRestaurant] = useState(null);
  const [menu, setMenu] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [modal, setModal] = useState(null);
  const [dishForm, setDishForm] = useState({});
  const [dishImageFile, setDishImageFile] = useState(null);

  const loadAll = async () => {
    setLoading(true);
    try {
      const [r, m, o] = await Promise.all([
        apiFetch('/manager/restaurant/'),
        apiFetch('/manager/menu-items/'),
        apiFetch('/manager/orders/'),
      ]);
      setRestaurant(r);
      setMenu(m);
      setOrders(o);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const saveRestaurant = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await apiFetch('/manager/restaurant/', {
        method: 'PATCH',
        body: {
          tagline: restaurant.tagline,
          address: restaurant.address,
          description: restaurant.description,
          opening_hours: restaurant.opening_hours,
          delivery_time: restaurant.delivery_time,
          is_open: restaurant.is_open,
        },
      });
      showToast('Restaurant updated!');
      loadAll();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const openDishModal = (item = null) => {
    setDishImageFile(null);
    setDishForm(
      item
        ? {
            name: item.name,
            section: item.section,
            price: item.price,
            description: item.description,
            is_veg: Boolean(item.is_veg),
            is_bestseller: Boolean(item.is_bestseller),
            is_available: Boolean(item.is_available),
            image_url: item.image_url || '',
          }
        : {
            name: '',
            section: 'Signature Mains',
            price: '',
            description: '',
            is_veg: true,
            is_bestseller: false,
            is_available: true,
            image_url: '/images/dosa.jpg',
          }
    );
    setModal(item || 'new');
  };

  const saveDish = async (e) => {
    e.preventDefault();
    try {
      const url = modal === 'new' ? '/manager/menu-items/' : `/manager/menu-items/${modal.id}/`;
      const method = modal === 'new' ? 'POST' : 'PATCH';
      if (dishImageFile) {
        const fd = new FormData();
        Object.entries(dishForm).forEach(([k, v]) => {
          if (v !== '' && v !== null && v !== undefined) fd.append(k, String(v));
        });
        fd.append('image', dishImageFile);
        await apiFetch(url, { method, body: fd, isForm: true });
      } else {
        await apiFetch(url, { method, body: dishForm });
      }
      showToast('Menu item saved!');
      setModal(null);
      loadAll();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const deleteDish = async (id, name) => {
    if (!window.confirm(`Delete "${name}"?`)) return;
    try {
      await apiFetch(`/manager/menu-items/${id}/`, { method: 'DELETE' });
      showToast('Dish removed');
      loadAll();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const updateOrderStatus = async (orderId, status) => {
    try {
      await apiFetch(`/manager/orders/${orderId}/status/`, { method: 'PATCH', body: { status } });
      showToast(`Order moved to ${status}`);
      loadAll();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const availableCount = menu.filter((m) => m.is_available).length;
  const activeOrders = orders.filter((o) => !['Delivered', 'Cancelled'].includes(o.status)).length;
  const revenue = orders
    .filter((o) => o.status !== 'Cancelled')
    .reduce((sum, o) => sum + Number(o.total || 0), 0);

  return (
    <div className="admin-shell" style={{ minHeight: '100vh' }}>
      <aside className="admin-sidebar">
        <div style={{ padding: '6px 12px 16px', borderBottom: '1px solid rgba(255,255,255,0.12)', marginBottom: 8 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
            <img src="/images/shopnest-icon.png" alt="ShopNest" className="brand-logo-img" style={{ width: 34, height: 34 }} />
            <span style={{ fontWeight: 800, color: '#fff', fontSize: '1.05rem', letterSpacing: '0.02em' }}>
              SHOP<span style={{ color: '#fb923c' }}>NEST</span>
            </span>
          </div>
          <span className="eyebrow" style={{ color: '#fb923c' }}>Partner Portal</span>
          <h2 style={{ fontSize: '1.15rem', fontWeight: 800, color: '#fff', margin: '4px 0 0' }}>Restaurant Manager</h2>
          <small style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.75rem' }}>
            {user?.managed_restaurant_name || user?.email}
          </small>
        </div>
        <button className={`admin-nav-item ${tab === 'restaurant' ? 'active' : ''}`} onClick={() => setTab('restaurant')}>
          <Store size={16} /> My Restaurant
        </button>
        <button className={`admin-nav-item ${tab === 'menu' ? 'active' : ''}`} onClick={() => setTab('menu')}>
          <UtensilsCrossed size={16} /> Menu Items ({menu.length})
        </button>
        <button className={`admin-nav-item ${tab === 'orders' ? 'active' : ''}`} onClick={() => setTab('orders')}>
          <ClipboardList size={16} /> Orders ({orders.length})
        </button>
        <button
          className="admin-nav-item"
          style={{ marginTop: 'auto', borderTop: '1px solid rgba(255,255,255,0.12)', paddingTop: 14, borderRadius: 0, color: '#fca5a5' }}
          onClick={async () => {
            await logout();
            navigate('/login', { replace: true });
          }}
        >
          <LogOut size={16} /> Logout
        </button>
      </aside>

      <main className="admin-main">
        {loading && !restaurant ? (
          <div className="skeleton" style={{ height: 320, borderRadius: 16 }} />
        ) : (
          <>
            {/* Top full-width KPI strip */}
            {restaurant && (
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))',
                  gap: 16,
                  marginBottom: 24,
                }}
              >
                <div className="kpi-card">
                  <small>Menu Dishes</small>
                  <strong>
                    {menu.length}{' '}
                    <span style={{ fontSize: '0.88rem', fontWeight: 600, color: 'var(--veg)' }}>
                      ({availableCount} live)
                    </span>
                  </strong>
                </div>
                <div className="kpi-card">
                  <small>Total Orders</small>
                  <strong>
                    {orders.length}{' '}
                    <span style={{ fontSize: '0.88rem', fontWeight: 600, color: 'var(--accent)' }}>
                      ({activeOrders} active)
                    </span>
                  </strong>
                </div>
                <div className="kpi-card">
                  <small>Kitchen Revenue</small>
                  <strong>{formatINR(revenue)}</strong>
                </div>
                <div className="kpi-card">
                  <small>Rating &amp; Status</small>
                  <strong style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: '1.5rem' }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                      <Star size={20} fill="#f97316" color="#f97316" /> {restaurant.rating}
                    </span>
                    <span className={`status-pill ${restaurant.is_open ? 'status-delivered' : 'status-cancelled'}`}>
                      {restaurant.is_open ? 'Open' : 'Closed'}
                    </span>
                  </strong>
                </div>
              </div>
            )}

            {/* MY RESTAURANT — Full-width balanced 2-column grid */}
            {tab === 'restaurant' && restaurant && (
              <div className="checkout-grid" style={{ gridTemplateColumns: 'minmax(0, 1.35fr) minmax(290px, 0.85fr)' }}>
                <div className="panel">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, marginBottom: 20, flexWrap: 'wrap' }}>
                    <div>
                      <span className="eyebrow">Assigned Kitchen</span>
                      <h2 style={{ fontSize: '1.85rem', fontWeight: 800, color: 'var(--navy)', margin: '6px 0 2px', letterSpacing: '-0.025em' }}>
                        {restaurant.name}
                      </h2>
                      <small style={{ color: 'var(--muted)', fontWeight: 600 }}>{restaurant.cuisine}</small>
                    </div>
                    <span className={`status-pill ${restaurant.is_open ? 'status-delivered' : 'status-cancelled'}`}>
                      <CheckCircle2 size={13} /> {restaurant.is_open ? 'Accepting Orders' : 'Paused'}
                    </span>
                  </div>

                  <form onSubmit={saveRestaurant}>
                    <div className="field">
                      <label>Tagline</label>
                      <input
                        className="input"
                        value={restaurant.tagline || ''}
                        onChange={(e) => setRestaurant({ ...restaurant, tagline: e.target.value })}
                        placeholder="Short signature line for your restaurant"
                      />
                    </div>

                    <div className="form-grid-2">
                      <div className="field">
                        <label>Opening Hours</label>
                        <input
                          className="input"
                          value={restaurant.opening_hours || ''}
                          onChange={(e) => setRestaurant({ ...restaurant, opening_hours: e.target.value })}
                        />
                      </div>
                      <div className="field">
                        <label>Delivery Time</label>
                        <input
                          className="input"
                          value={restaurant.delivery_time || ''}
                          onChange={(e) => setRestaurant({ ...restaurant, delivery_time: e.target.value })}
                        />
                      </div>
                    </div>

                    <div className="field">
                      <label>Address / Location</label>
                      <input
                        className="input"
                        value={restaurant.address || ''}
                        onChange={(e) => setRestaurant({ ...restaurant, address: e.target.value })}
                      />
                    </div>

                    <div className="field">
                      <label>Description</label>
                      <textarea
                        className="textarea"
                        rows={4}
                        value={restaurant.description || ''}
                        onChange={(e) => setRestaurant({ ...restaurant, description: e.target.value })}
                      />
                    </div>

                    <label className={`cod-option ${restaurant.is_open ? 'selected' : ''}`} style={{ marginBottom: 20, alignItems: 'center' }}>
                      <input
                        type="checkbox"
                        checked={Boolean(restaurant.is_open)}
                        onChange={(e) => setRestaurant({ ...restaurant, is_open: e.target.checked })}
                      />
                      <div>
                        <strong style={{ display: 'block', color: 'var(--navy)', fontSize: '0.92rem' }}>
                          Currently Open for Orders
                        </strong>
                        <small style={{ color: 'var(--muted)' }}>
                          Uncheck to temporarily pause incoming orders from customers.
                        </small>
                      </div>
                    </label>

                    <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                      <button className="btn btn-accent btn-lg" disabled={saving}>
                        {saving ? 'Saving...' : 'Save Restaurant Settings'}
                      </button>
                      <button
                        type="button"
                        className="btn btn-outline btn-lg"
                        onClick={() => {
                          setTab('menu');
                          openDishModal(null);
                        }}
                      >
                        <Plus size={16} /> Add New Dish
                      </button>
                    </div>
                  </form>
                </div>

                {/* Live Storefront Preview Card */}
                <div style={{ display: 'grid', gap: 18 }}>
                  <div className="card" style={{ cursor: 'default' }}>
                    <div
                      className="card-media"
                      style={{
                        aspectRatio: '16 / 10',
                        ...(isLogoAsset(restaurant.display_image)
                          ? { background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 18 }
                          : {}),
                      }}
                    >
                      <img
                        src={restaurant.display_image || fallbackImage('food')}
                        alt={restaurant.name}
                        style={isLogoAsset(restaurant.display_image) ? { objectFit: 'contain', width: '100%', height: '100%' } : undefined}
                        onError={(e) => {
                          e.currentTarget.src = fallbackImage('food');
                        }}
                      />
                      <span className="card-badge">{restaurant.cuisine}</span>
                    </div>
                    <div className="card-body">
                      <div className="card-meta">
                        <span style={{ color: 'var(--accent)' }}>Live Preview</span>
                        <span className="rating-pill">
                          <Star size={13} fill="#f97316" color="#f97316" /> {restaurant.rating} ({restaurant.reviews_count})
                        </span>
                      </div>
                      <h3 className="card-title" style={{ fontSize: '1.22rem' }}>{restaurant.name}</h3>
                      <p className="card-desc">{restaurant.tagline || restaurant.description}</p>
                      <div style={{ display: 'grid', gap: 8, fontSize: '0.82rem', color: 'var(--ink-secondary)', paddingTop: 12, borderTop: '1px solid var(--border)' }}>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}>
                          <Clock size={14} color="var(--accent)" /> {restaurant.opening_hours} · {restaurant.delivery_time}
                        </span>
                        {restaurant.address && (
                          <span style={{ display: 'inline-flex', alignItems: 'flex-start', gap: 7 }}>
                            <MapPin size={14} color="var(--accent)" style={{ marginTop: 2, flexShrink: 0 }} /> {restaurant.address}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="panel">
                    <h3 style={{ fontSize: '1rem', fontWeight: 800, color: 'var(--navy)', margin: '0 0 12px' }}>
                      Quick Actions
                    </h3>
                    <div style={{ display: 'grid', gap: 8 }}>
                      <button className="btn btn-primary" style={{ justifyContent: 'flex-start' }} onClick={() => setTab('menu')}>
                        <UtensilsCrossed size={16} /> Manage {menu.length} Menu Dishes
                      </button>
                      <button className="btn btn-outline" style={{ justifyContent: 'flex-start' }} onClick={() => setTab('orders')}>
                        <ClipboardList size={16} /> View {orders.length} Incoming Orders
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* MENU ITEMS */}
            {tab === 'menu' && (
              <div>
                <div className="section-header" style={{ marginBottom: 18 }}>
                  <div>
                    <span className="eyebrow">Kitchen Catalog</span>
                    <h2 style={{ fontSize: '1.8rem' }}>Menu Items ({menu.length})</h2>
                  </div>
                  <button className="btn btn-accent" onClick={() => openDishModal(null)}>
                    <Plus size={16} /> Add Dish
                  </button>
                </div>
                <div className="table-wrap">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Dish</th>
                        <th>Section</th>
                        <th>Price</th>
                        <th>Type</th>
                        <th>Status</th>
                        <th style={{ textAlign: 'right' }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {menu.map((m) => (
                        <tr key={m.id}>
                          <td>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                              <img src={m.display_image || fallbackImage('dish')} alt={m.name} className="table-thumb" />
                              <div>
                                <strong style={{ display: 'block', color: 'var(--navy)' }}>{m.name}</strong>
                                {m.is_bestseller && <small style={{ color: 'var(--accent)', fontWeight: 700 }}>Bestseller</small>}
                              </div>
                            </div>
                          </td>
                          <td>{m.section}</td>
                          <td className="tabular"><strong>{formatINR(m.price)}</strong></td>
                          <td><span className={`diet-mark ${m.is_veg ? '' : 'nonveg'}`} title={m.is_veg ? 'Veg' : 'Non-Veg'} /></td>
                          <td>
                            <span className={`status-pill ${m.is_available ? 'status-delivered' : 'status-cancelled'}`}>
                              {m.is_available ? 'Available' : 'Unavailable'}
                            </span>
                          </td>
                          <td style={{ textAlign: 'right' }}>
                            <div style={{ display: 'inline-flex', gap: 6 }}>
                              <button className="btn btn-outline btn-sm" onClick={() => openDishModal(m)}><Pencil size={13} /> Edit</button>
                              <button className="btn btn-danger btn-sm" onClick={() => deleteDish(m.id, m.name)}><Trash2 size={13} /></button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* ORDERS */}
            {tab === 'orders' && (
              <div>
                <div className="section-header" style={{ marginBottom: 18 }}>
                  <div>
                    <span className="eyebrow">Order Queue</span>
                    <h2 style={{ fontSize: '1.8rem' }}>Incoming Orders ({orders.length})</h2>
                  </div>
                </div>
                <div className="table-wrap">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Order #</th>
                        <th>Customer</th>
                        <th>Items</th>
                        <th>Total</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {orders.map((o) => (
                        <tr key={o.id}>
                          <td>
                            <strong>{o.order_number}</strong>
                            <div style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>{o.payment_method}</div>
                          </td>
                          <td>
                            {o.full_name}
                            <div style={{ fontSize: '0.76rem', color: 'var(--muted)' }}>{o.phone}</div>
                          </td>
                          <td>{o.items.map((i) => `${i.name} ×${i.quantity}`).join(', ')}</td>
                          <td className="tabular"><strong>{formatINR(o.total)}</strong></td>
                          <td>
                            <select
                              className="select"
                              style={{ width: 160, padding: '6px 8px', fontSize: '0.84rem' }}
                              value={o.status}
                              onChange={(e) => updateOrderStatus(o.id, e.target.value)}
                            >
                              {STATUS_LIST.map((s) => (
                                <option key={s} value={s}>{s}</option>
                              ))}
                            </select>
                            <div style={{ marginTop: 4 }}>
                              <span className={`status-pill ${statusClass(o.status)}`}>{o.status}</span>
                            </div>
                          </td>
                        </tr>
                      ))}
                      {orders.length === 0 && (
                        <tr>
                          <td colSpan={5} style={{ textAlign: 'center', color: 'var(--muted)', padding: '36px 16px' }}>
                            No incoming orders yet — new orders for {restaurant?.name} will appear here automatically.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </>
        )}
      </main>

      {modal && (
        <div className="modal-overlay" onClick={() => setModal(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{modal === 'new' ? 'Add Dish' : 'Edit Dish'}</h3>
              <button className="icon-btn" onClick={() => setModal(null)}><X size={18} /></button>
            </div>
            <form className="modal-body" onSubmit={saveDish}>
              <div className="form-grid-2">
                <div className="field"><label>Dish Name</label><input className="input" value={dishForm.name} onChange={(e) => setDishForm({ ...dishForm, name: e.target.value })} required /></div>
                <div className="field"><label>Section</label><input className="input" value={dishForm.section} onChange={(e) => setDishForm({ ...dishForm, section: e.target.value })} required /></div>
              </div>
              <div className="form-grid-2">
                <div className="field"><label>Price (₹)</label><input type="number" step="0.01" className="input" value={dishForm.price} onChange={(e) => setDishForm({ ...dishForm, price: e.target.value })} required /></div>
                <div className="field"><label>Upload Image (JPG/PNG/WEBP)</label><input type="file" accept="image/jpeg,image/png,image/webp" className="input" onChange={(e) => setDishImageFile(e.target.files?.[0] || null)} /></div>
              </div>
              <div className="field"><label>Or Image URL</label><input className="input" value={dishForm.image_url} onChange={(e) => setDishForm({ ...dishForm, image_url: e.target.value })} /></div>
              <div className="field"><label>Description</label><textarea className="textarea" value={dishForm.description} onChange={(e) => setDishForm({ ...dishForm, description: e.target.value })} /></div>
              <div style={{ display: 'flex', gap: 18, flexWrap: 'wrap', marginBottom: 16 }}>
                <label><input type="checkbox" checked={Boolean(dishForm.is_veg)} onChange={(e) => setDishForm({ ...dishForm, is_veg: e.target.checked })} /> Vegetarian</label>
                <label><input type="checkbox" checked={Boolean(dishForm.is_bestseller)} onChange={(e) => setDishForm({ ...dishForm, is_bestseller: e.target.checked })} /> Bestseller</label>
                <label><input type="checkbox" checked={Boolean(dishForm.is_available)} onChange={(e) => setDishForm({ ...dishForm, is_available: e.target.checked })} /> Available</label>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                <button type="button" className="btn btn-outline" onClick={() => setModal(null)}>Cancel</button>
                <button type="submit" className="btn btn-accent">Save Dish</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
