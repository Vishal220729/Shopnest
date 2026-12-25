import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  ClipboardList,
  FolderKanban,
  LayoutDashboard,
  LogOut,
  Mail,
  Package,
  Pencil,
  Plus,
  Store,
  Trash2,
  Users,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { apiFetch, fallbackImage, formatINR } from '../services/api';

const TABS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'products', label: 'Products', icon: Package },
  { id: 'restaurants', label: 'Restaurants', icon: Store },
  { id: 'menus', label: 'Food Menus', icon: UtensilsCrossed },
  { id: 'categories', label: 'Categories', icon: FolderKanban },
  { id: 'orders', label: 'Orders', icon: ClipboardList },
  { id: 'users', label: 'Users', icon: Users },
  { id: 'messages', label: 'Messages', icon: Mail },
];

const ORDER_STATUSES = [
  'Pending',
  'Confirmed',
  'Processing',
  'Preparing',
  'Shipped',
  'Out for Delivery',
  'Delivered',
  'Cancelled',
];

function statusClass(status) {
  const s = (status || '').toLowerCase();
  if (s === 'confirmed' || s === 'processing') return 'status-confirmed';
  if (s === 'preparing' || s === 'shipped') return 'status-preparing';
  if (s.includes('out')) return 'status-out';
  if (s === 'delivered') return 'status-delivered';
  if (s === 'cancelled') return 'status-cancelled';
  return 'status-pending';
}

export default function AdminPage() {
  const { user, logout } = useAuth();
  const { showToast } = useCart();
  const navigate = useNavigate();
  const [tab, setTab] = useState('overview');
  const [stats, setStats] = useState(null);
  const [products, setProducts] = useState([]);
  const [restaurants, setRestaurants] = useState([]);
  const [menus, setMenus] = useState([]);
  const [categories, setCategories] = useState([]);
  const [orders, setOrders] = useState([]);
  const [users, setUsers] = useState([]);
  const [userSearch, setUserSearch] = useState('');
  const [messages, setMessages] = useState([]);
  const [orderFilter, setOrderFilter] = useState('All');
  const [loading, setLoading] = useState(true);

  const [modal, setModal] = useState(null);
  const [form, setForm] = useState({});
  const [imageFile, setImageFile] = useState(null);
  const [saving, setSaving] = useState(false);

  const loadAll = async () => {
    setLoading(true);
    try {
      const [s, p, r, m, c, o, u, msg] = await Promise.all([
        apiFetch('/admin/stats/'),
        apiFetch('/admin/products/'),
        apiFetch('/admin/restaurants/'),
        apiFetch('/admin/menu-items/'),
        apiFetch('/admin/categories/'),
        apiFetch('/admin/orders/'),
        apiFetch('/admin/users/'),
        apiFetch('/admin/messages/'),
      ]);
      setStats(s);
      setProducts(p);
      setRestaurants(r);
      setMenus(m);
      setCategories(c);
      setOrders(o);
      setUsers(u);
      setMessages(msg);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const openModal = (type, item = null) => {
    setImageFile(null);
    if (type === 'product') {
      setForm(
        item
          ? {
              name: item.name,
              brand: item.brand || '',
              category: item.category || '',
              price: item.price,
              original_price: item.original_price || '',
              stock: item.stock,
              rating: item.rating,
              image_url: item.image_url || '',
              description: item.description || '',
              featured: Boolean(item.featured),
              is_active: Boolean(item.is_active),
            }
          : {
              name: '',
              brand: '',
              category: categories.find((c) => c.category_type === 'product')?.id || '',
              price: '',
              original_price: '',
              stock: 20,
              rating: 4.7,
              image_url: '/images/headphones.jpg',
              description: '',
              featured: true,
              is_active: true,
            }
      );
    } else if (type === 'restaurant') {
      setForm(
        item
          ? {
              name: item.name,
              cuisine: item.cuisine,
              tagline: item.tagline || '',
              description: item.description || '',
              address: item.address || '',
              opening_hours: item.opening_hours || '8:00 AM – 10:30 PM',
              delivery_time: item.delivery_time || '25–35 mins',
              rating: item.rating || '4.6',
              image_url: item.image_url || '',
              banner_url: item.banner_url || '',
              is_open: Boolean(item.is_open),
              featured: Boolean(item.featured),
            }
          : {
              name: '',
              cuisine: 'South Indian Veg',
              tagline: '',
              description: '',
              address: '',
              opening_hours: '8:00 AM – 10:30 PM',
              delivery_time: '25–35 mins',
              rating: '4.6',
              image_url: '/images/tn_rest_veg.jpg',
              banner_url: '/images/tn_rest_veg.jpg',
              is_open: true,
              featured: false,
            }
      );
    } else if (type === 'menu') {
      setForm(
        item
          ? {
              restaurant: item.restaurant,
              name: item.name,
              section: item.section || 'Signature Mains',
              price: item.price,
              original_price: item.original_price || '',
              description: item.description || '',
              image_url: item.image_url || '',
              is_veg: Boolean(item.is_veg),
              is_bestseller: Boolean(item.is_bestseller),
              is_available: Boolean(item.is_available),
            }
          : {
              restaurant: restaurants[0]?.id || '',
              name: '',
              section: 'Signature Mains',
              price: '',
              original_price: '',
              description: '',
              image_url: '/images/dosa.jpg',
              is_veg: true,
              is_bestseller: false,
              is_available: true,
            }
      );
    } else if (type === 'category') {
      setForm(item ? { name: item.name, category_type: item.category_type, description: item.description || '' } : { name: '', category_type: 'product', description: '' });
    }
    setModal({ type, item });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!modal) return;
    setSaving(true);
    const { type, item } = modal;
    const endpoints = {
      product: '/admin/products/',
      restaurant: '/admin/restaurants/',
      menu: '/admin/menu-items/',
      category: '/admin/categories/',
    };
    const url = item ? `${endpoints[type]}${item.id}/` : endpoints[type];

    try {
      if (imageFile && type !== 'category') {
        const fd = new FormData();
        Object.entries(form).forEach(([k, v]) => {
          if (v !== '' && v !== null && v !== undefined) fd.append(k, String(v));
        });
        fd.append('image', imageFile);
        await apiFetch(url, { method: item ? 'PATCH' : 'POST', body: fd, isForm: true });
      } else {
        const payload = { ...form };
        if (type === 'product') {
          if (payload.original_price === '') payload.original_price = null;
          if (payload.category === '') payload.category = null;
        }
        if (type === 'menu' && payload.original_price === '') payload.original_price = null;
        await apiFetch(url, { method: item ? 'PATCH' : 'POST', body: payload });
      }
      showToast(`${type.charAt(0).toUpperCase() + type.slice(1)} ${item ? 'updated' : 'created'}!`);
      setModal(null);
      await loadAll();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (endpoint, id, label) => {
    if (!window.confirm(`Delete "${label}" permanently?`)) return;
    try {
      await apiFetch(`${endpoint}${id}/`, { method: 'DELETE' });
      showToast(`${label} deleted`);
      await loadAll();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleOrderStatus = async (orderId, status) => {
    try {
      await apiFetch(`/admin/orders/${orderId}/`, { method: 'PATCH', body: { status } });
      showToast(`Order status updated to ${status}`);
      await loadAll();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleUserUpdate = async (userId, payload) => {
    try {
      await apiFetch(`/admin/users/${userId}/`, { method: 'PATCH', body: payload });
      showToast('User updated');
      await loadAll();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const setField = (k) => (e) => {
    const val = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setForm((f) => ({ ...f, [k]: val }));
  };

  const visibleOrders = orderFilter === 'All' ? orders : orders.filter((o) => o.status === orderFilter);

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
          <span className="eyebrow" style={{ color: '#fb923c' }}>Control Center</span>
          <h2 style={{ fontSize: '1.2rem', fontWeight: 800, color: '#fff', margin: '4px 0 0' }}>Admin Dashboard</h2>
          <small style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.75rem' }}>{user?.email}</small>
        </div>
        {TABS.map((t) => (
          <button key={t.id} className={`admin-nav-item ${tab === t.id ? 'active' : ''}`} onClick={() => setTab(t.id)}>
            <t.icon size={16} /> {t.label}
          </button>
        ))}
        <button
          className="admin-nav-item"
          style={{ marginTop: 'auto', borderTop: '1px solid rgba(255,255,255,0.12)', paddingTop: 14, borderRadius: 0, color: '#fca5a5' }}
          onClick={async () => { await logout(); navigate('/login', { replace: true }); }}
        >
          <LogOut size={16} /> Logout
        </button>
      </aside>

      <main className="admin-main">
        {loading && !stats ? (
          <div className="skeleton" style={{ height: 320, borderRadius: 16 }} />
        ) : (
          <>
            {tab === 'overview' && stats && (
              <div>
                <div className="section-header" style={{ marginBottom: 20 }}>
                  <div>
                    <span className="eyebrow">Store Performance</span>
                    <h2>Dashboard Overview</h2>
                  </div>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    <button className="btn btn-accent btn-sm" onClick={() => openModal('product')}><Plus size={15} /> Add Product</button>
                    <button className="btn btn-primary btn-sm" onClick={() => openModal('restaurant')}><Plus size={15} /> Add Restaurant</button>
                  </div>
                </div>

                <div className="kpi-grid">
                  <div className="kpi-card"><small>Total Users</small><strong>{stats.users_total}</strong></div>
                  <div className="kpi-card"><small>Total Products</small><strong>{stats.products_total}</strong></div>
                  <div className="kpi-card"><small>Total Restaurants</small><strong>{stats.restaurants_total}</strong></div>
                  <div className="kpi-card"><small>Total Food Items</small><strong>{stats.menu_items_total}</strong></div>
                  <div className="kpi-card"><small>Total Orders ({stats.orders_active} active)</small><strong>{stats.orders_total}</strong></div>
                  <div className="kpi-card"><small>Total Revenue (COD)</small><strong>{formatINR(stats.revenue)}</strong></div>
                </div>

                <div className="checkout-grid" style={{ marginBottom: 24 }}>
                  <div className="panel">
                    <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: 'var(--navy)', margin: '0 0 12px', display: 'flex', alignItems: 'center', gap: 8 }}>
                      <AlertTriangle size={16} color="var(--accent)" /> Low Stock Alerts (≤ 15)
                    </h3>
                    {(stats.low_stock_products || []).length === 0 ? (
                      <p style={{ color: 'var(--muted)', fontSize: '0.88rem' }}>All products are well stocked.</p>
                    ) : (
                      <div style={{ display: 'grid', gap: 8 }}>
                        {stats.low_stock_products.map((p) => (
                          <div key={p.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.86rem', padding: '8px 0', borderBottom: '1px solid var(--border)' }}>
                            <strong>{p.name}</strong>
                            <span className="status-pill status-preparing">{p.stock} left</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="panel">
                    <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: 'var(--navy)', margin: '0 0 12px' }}>Order Status Summary</h3>
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                      {(stats.status_summary || []).map((row) => (
                        <div key={row.status} className="spec-item" style={{ minWidth: 110 }}>
                          <small>{row.status}</small>
                          <strong style={{ fontSize: '1.3rem', color: 'var(--navy)' }}>{row.count}</strong>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--navy)', margin: '0 0 12px' }}>Recent Orders</h3>
                <div className="table-wrap" style={{ marginBottom: 24 }}>
                  <table className="data-table">
                    <thead><tr><th>Order</th><th>Type</th><th>Customer</th><th>Total</th><th>Status</th></tr></thead>
                    <tbody>
                      {(stats.recent_orders || []).map((o) => (
                        <tr key={o.id}>
                          <td><strong>{o.order_number}</strong></td>
                          <td>{o.order_type === 'restaurant' ? o.restaurant_name : 'Products'}</td>
                          <td>{o.full_name}</td>
                          <td className="tabular"><strong>{formatINR(o.total)}</strong></td>
                          <td><span className={`status-pill ${statusClass(o.status)}`}>{o.status}</span></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--navy)', margin: '0 0 12px' }}>Recent Registrations</h3>
                <div className="table-wrap">
                  <table className="data-table">
                    <thead><tr><th>Username</th><th>Name</th><th>Email</th><th>Role</th></tr></thead>
                    <tbody>
                      {(stats.recent_registrations || []).map((u) => (
                        <tr key={u.id}>
                          <td><strong>{u.username}</strong></td>
                          <td>{u.full_name}</td>
                          <td>{u.email}</td>
                          <td><span className="status-pill status-pending">{u.role}</span></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {tab === 'products' && (
              <div>
                <div className="section-header" style={{ marginBottom: 18 }}>
                  <h2>Products ({products.length})</h2>
                  <button className="btn btn-accent btn-sm" onClick={() => openModal('product')}><Plus size={15} /> Add Product</button>
                </div>
                <div className="table-wrap">
                  <table className="data-table">
                    <thead><tr><th>Product</th><th>Category</th><th>Price</th><th>Stock</th><th>Status</th><th style={{ textAlign: 'right' }}>Actions</th></tr></thead>
                    <tbody>
                      {products.map((p) => (
                        <tr key={p.id}>
                          <td><div style={{ display: 'flex', alignItems: 'center', gap: 10 }}><img src={p.display_image || fallbackImage('product')} alt={p.name} className="table-thumb" /><div><strong>{p.name}</strong><div style={{ fontSize: '0.76rem', color: 'var(--muted)' }}>{p.brand}</div></div></div></td>
                          <td>{p.category_name || '—'}</td>
                          <td className="tabular"><strong>{formatINR(p.price)}</strong></td>
                          <td className="tabular">{p.stock}</td>
                          <td><span className={`status-pill ${p.is_active ? 'status-delivered' : 'status-cancelled'}`}>{p.is_active ? 'Active' : 'Inactive'}</span></td>
                          <td style={{ textAlign: 'right' }}>
                            <div style={{ display: 'inline-flex', gap: 6 }}>
                              <button className="btn btn-outline btn-sm" onClick={() => openModal('product', p)}><Pencil size={13} /></button>
                              <button className="btn btn-danger btn-sm" onClick={() => handleDelete('/admin/products/', p.id, p.name)}><Trash2 size={13} /></button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {tab === 'restaurants' && (
              <div>
                <div className="section-header" style={{ marginBottom: 18 }}>
                  <h2>Restaurants ({restaurants.length})</h2>
                  <button className="btn btn-accent btn-sm" onClick={() => openModal('restaurant')}><Plus size={15} /> Add Restaurant</button>
                </div>
                <div className="table-wrap">
                  <table className="data-table">
                    <thead><tr><th>Restaurant</th><th>Cuisine</th><th>Hours</th><th>Dishes</th><th>Status</th><th style={{ textAlign: 'right' }}>Actions</th></tr></thead>
                    <tbody>
                      {restaurants.map((r) => (
                        <tr key={r.id}>
                          <td><div style={{ display: 'flex', alignItems: 'center', gap: 10 }}><img src={r.display_image || fallbackImage('food')} alt={r.name} className="table-thumb" /><div><strong>{r.name}</strong><div style={{ fontSize: '0.76rem', color: 'var(--muted)' }}>{r.address}</div></div></div></td>
                          <td>{r.cuisine}</td>
                          <td style={{ fontSize: '0.8rem' }}>{r.opening_hours}</td>
                          <td className="tabular">{r.menu_count}</td>
                          <td><span className={`status-pill ${r.is_open ? 'status-delivered' : 'status-cancelled'}`}>{r.is_open ? 'Open' : 'Closed'}</span></td>
                          <td style={{ textAlign: 'right' }}>
                            <div style={{ display: 'inline-flex', gap: 6 }}>
                              <button className="btn btn-outline btn-sm" onClick={() => openModal('restaurant', r)}><Pencil size={13} /></button>
                              <button className="btn btn-danger btn-sm" onClick={() => handleDelete('/admin/restaurants/', r.id, r.name)}><Trash2 size={13} /></button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {tab === 'menus' && (
              <div>
                <div className="section-header" style={{ marginBottom: 18 }}>
                  <h2>Food Menus ({menus.length})</h2>
                  <button className="btn btn-accent btn-sm" onClick={() => openModal('menu')}><Plus size={15} /> Add Food Item</button>
                </div>
                <div className="table-wrap">
                  <table className="data-table">
                    <thead><tr><th>Dish</th><th>Restaurant</th><th>Section</th><th>Price</th><th>Status</th><th style={{ textAlign: 'right' }}>Actions</th></tr></thead>
                    <tbody>
                      {menus.map((m) => (
                        <tr key={m.id}>
                          <td><div style={{ display: 'flex', alignItems: 'center', gap: 10 }}><img src={m.display_image || fallbackImage('dish')} alt={m.name} className="table-thumb" /><strong>{m.name}</strong></div></td>
                          <td>{m.restaurant_name}</td>
                          <td>{m.section}</td>
                          <td className="tabular"><strong>{formatINR(m.price)}</strong></td>
                          <td><span className={`status-pill ${m.is_available ? 'status-delivered' : 'status-cancelled'}`}>{m.is_available ? 'Available' : 'Hidden'}</span></td>
                          <td style={{ textAlign: 'right' }}>
                            <div style={{ display: 'inline-flex', gap: 6 }}>
                              <button className="btn btn-outline btn-sm" onClick={() => openModal('menu', m)}><Pencil size={13} /></button>
                              <button className="btn btn-danger btn-sm" onClick={() => handleDelete('/admin/menu-items/', m.id, m.name)}><Trash2 size={13} /></button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {tab === 'categories' && (
              <div>
                <div className="section-header" style={{ marginBottom: 18 }}>
                  <h2>Categories ({categories.length})</h2>
                  <button className="btn btn-accent btn-sm" onClick={() => openModal('category')}><Plus size={15} /> Add Category</button>
                </div>
                <div className="table-wrap">
                  <table className="data-table">
                    <thead><tr><th>Name</th><th>Type</th><th>Description</th><th>Items</th><th style={{ textAlign: 'right' }}>Actions</th></tr></thead>
                    <tbody>
                      {categories.map((c) => (
                        <tr key={c.id}>
                          <td><strong>{c.name}</strong></td>
                          <td><span className="status-pill status-pending">{c.category_type}</span></td>
                          <td style={{ color: 'var(--muted)' }}>{c.description || '—'}</td>
                          <td className="tabular">{c.product_count}</td>
                          <td style={{ textAlign: 'right' }}>
                            <div style={{ display: 'inline-flex', gap: 6 }}>
                              <button className="btn btn-outline btn-sm" onClick={() => openModal('category', c)}><Pencil size={13} /></button>
                              <button className="btn btn-danger btn-sm" onClick={() => handleDelete('/admin/categories/', c.id, c.name)}><Trash2 size={13} /></button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {tab === 'orders' && (
              <div>
                <div className="section-header" style={{ marginBottom: 18 }}>
                  <h2>Orders ({visibleOrders.length})</h2>
                  <select className="select-input" value={orderFilter} onChange={(e) => setOrderFilter(e.target.value)}>
                    <option value="All">All Statuses</option>
                    {ORDER_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                <div className="table-wrap">
                  <table className="data-table">
                    <thead><tr><th>Order #</th><th>Type</th><th>Customer</th><th>Total</th><th>Payment</th><th>Status</th><th style={{ textAlign: 'right' }}>Delete</th></tr></thead>
                    <tbody>
                      {visibleOrders.map((o) => (
                        <tr key={o.id}>
                          <td><strong>{o.order_number}</strong></td>
                          <td>{o.order_type === 'restaurant' ? o.restaurant_name : 'Products'}</td>
                          <td>{o.full_name}<div style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>{o.phone}</div></td>
                          <td className="tabular"><strong>{formatINR(o.total)}</strong></td>
                          <td style={{ fontSize: '0.8rem' }}>{o.payment_method}<div style={{ color: 'var(--muted)' }}>{o.payment_status}</div></td>
                          <td>
                            <select className="select" style={{ padding: '6px 8px', width: 150, fontSize: '0.82rem' }} value={o.status} onChange={(e) => handleOrderStatus(o.id, e.target.value)}>
                              {ORDER_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                            </select>
                          </td>
                          <td style={{ textAlign: 'right' }}>
                            <button className="btn btn-danger btn-sm" onClick={() => handleDelete('/admin/orders/', o.id, o.order_number)}><Trash2 size={13} /></button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {tab === 'users' && (
              <div>
                <div className="section-header" style={{ marginBottom: 18 }}>
                  <h2 style={{ fontSize: '1.7rem', fontWeight: 800, color: 'var(--navy)', margin: 0 }}>
                    Users &amp; Restaurant Logins ({users.length})
                  </h2>
                  <input
                    type="search"
                    className="select-input"
                    style={{ width: 260 }}
                    placeholder="Search user or restaurant..."
                    value={userSearch}
                    onChange={(e) => setUserSearch(e.target.value)}
                  />
                </div>
                <div className="table-wrap">
                  <table className="data-table">
                    <thead><tr><th>User</th><th>Email</th><th>Assigned Restaurant</th><th>Orders</th><th>Role</th><th>Active</th></tr></thead>
                    <tbody>
                      {users
                        .filter((u) => {
                          const q = userSearch.trim().toLowerCase();
                          if (!q) return true;
                          return (
                            u.username.toLowerCase().includes(q) ||
                            (u.email || '').toLowerCase().includes(q) ||
                            (u.full_name || '').toLowerCase().includes(q) ||
                            (u.managed_restaurant_name || '').toLowerCase().includes(q)
                          );
                        })
                        .map((u) => (
                        <tr key={u.id}>
                          <td><strong>{u.full_name}</strong><div style={{ fontSize: '0.76rem', color: 'var(--muted)' }}>@{u.username}</div></td>
                          <td>{u.email}</td>
                          <td>{u.managed_restaurant_name || <span style={{ color: 'var(--muted)' }}>—</span>}</td>
                          <td className="tabular">{u.orders_count}</td>
                          <td>
                            <select
                              className="select"
                              style={{ width: 165, padding: '6px 8px', fontSize: '0.82rem' }}
                              value={u.role}
                              onChange={(e) => handleUserUpdate(u.id, { role: e.target.value })}
                            >
                              <option value="customer">Customer</option>
                              <option value="restaurant_manager">Restaurant Manager</option>
                              <option value="admin">Admin</option>
                            </select>
                          </td>
                          <td>
                            <button
                              className={`btn btn-sm ${u.is_active ? 'btn-outline' : 'btn-danger'}`}
                              onClick={() => handleUserUpdate(u.id, { is_active: !u.is_active })}
                            >
                              {u.is_active ? 'Active' : 'Inactive'}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {tab === 'messages' && (
              <div>
                <h2 style={{ fontSize: '1.7rem', fontWeight: 800, color: 'var(--navy)', margin: '0 0 18px' }}>Contact Messages ({messages.length})</h2>
                <div style={{ display: 'grid', gap: 12 }}>
                  {messages.length === 0 && <div className="panel" style={{ color: 'var(--muted)' }}>No contact messages yet.</div>}
                  {messages.map((m) => (
                    <div key={m.id} className="panel">
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                        <strong style={{ color: 'var(--navy)' }}>{m.subject}</strong>
                        <small style={{ color: 'var(--muted)' }}>{new Date(m.created_at).toLocaleString('en-IN')}</small>
                      </div>
                      <small style={{ color: 'var(--accent)', fontWeight: 700 }}>{m.name} ({m.email})</small>
                      <p style={{ margin: '8px 0 0', color: 'var(--ink-secondary)', fontSize: '0.9rem' }}>{m.message}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </main>

      <AnimatePresence>
        {modal && (
          <motion.div className="modal-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setModal(null)}>
            <motion.div className="modal-card" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <h3>{modal.item ? 'Edit' : 'Add'} {modal.type}</h3>
                <button className="icon-btn" onClick={() => setModal(null)}><X size={18} /></button>
              </div>
              <form className="modal-body" onSubmit={handleSave}>
                {modal.type === 'product' && (
                  <>
                    <div className="form-grid-2">
                      <div className="field"><label>Name</label><input className="input" value={form.name} onChange={setField('name')} required /></div>
                      <div className="field"><label>Brand</label><input className="input" value={form.brand} onChange={setField('brand')} /></div>
                    </div>
                    <div className="form-grid-2">
                      <div className="field"><label>Category</label><select className="select" value={form.category} onChange={setField('category')}><option value="">Uncategorized</option>{categories.filter((c) => c.category_type === 'product').map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
                      <div className="field"><label>Stock</label><input type="number" className="input" value={form.stock} onChange={setField('stock')} required min="0" /></div>
                    </div>
                    <div className="form-grid-2">
                      <div className="field"><label>Price (₹)</label><input type="number" step="0.01" className="input" value={form.price} onChange={setField('price')} required /></div>
                      <div className="field"><label>Original Price (₹)</label><input type="number" step="0.01" className="input" value={form.original_price} onChange={setField('original_price')} /></div>
                    </div>
                    <div className="form-grid-2">
                      <div className="field"><label>Upload Image (JPG/PNG/WEBP)</label><input type="file" accept="image/jpeg,image/png,image/webp" className="input" onChange={(e) => setImageFile(e.target.files?.[0] || null)} /></div>
                      <div className="field"><label>Or Image URL</label><input className="input" value={form.image_url} onChange={setField('image_url')} /></div>
                    </div>
                    <div className="field"><label>Description</label><textarea className="textarea" value={form.description} onChange={setField('description')} /></div>
                    <div style={{ display: 'flex', gap: 18, marginBottom: 16 }}>
                      <label><input type="checkbox" checked={form.featured} onChange={setField('featured')} /> Featured</label>
                      <label><input type="checkbox" checked={form.is_active} onChange={setField('is_active')} /> Active</label>
                    </div>
                  </>
                )}

                {modal.type === 'restaurant' && (
                  <>
                    <div className="form-grid-2">
                      <div className="field"><label>Restaurant Name</label><input className="input" value={form.name} onChange={setField('name')} required /></div>
                      <div className="field"><label>Cuisine</label><input className="input" value={form.cuisine} onChange={setField('cuisine')} required /></div>
                    </div>
                    <div className="field"><label>Tagline</label><input className="input" value={form.tagline} onChange={setField('tagline')} /></div>
                    <div className="field"><label>Address / City</label><input className="input" value={form.address} onChange={setField('address')} /></div>
                    <div className="form-grid-2">
                      <div className="field"><label>Opening Hours</label><input className="input" value={form.opening_hours} onChange={setField('opening_hours')} /></div>
                      <div className="field"><label>Delivery Time</label><input className="input" value={form.delivery_time} onChange={setField('delivery_time')} /></div>
                    </div>
                    <div className="form-grid-2">
                      <div className="field"><label>Upload Image</label><input type="file" accept="image/jpeg,image/png,image/webp" className="input" onChange={(e) => setImageFile(e.target.files?.[0] || null)} /></div>
                      <div className="field"><label>Or Image URL</label><input className="input" value={form.image_url} onChange={setField('image_url')} /></div>
                    </div>
                    <div className="field"><label>Description</label><textarea className="textarea" value={form.description} onChange={setField('description')} /></div>
                    <div style={{ display: 'flex', gap: 18, marginBottom: 16 }}>
                      <label><input type="checkbox" checked={form.is_open} onChange={setField('is_open')} /> Open Now</label>
                      <label><input type="checkbox" checked={form.featured} onChange={setField('featured')} /> Featured</label>
                    </div>
                  </>
                )}

                {modal.type === 'menu' && (
                  <>
                    <div className="form-grid-2">
                      <div className="field"><label>Restaurant</label><select className="select" value={form.restaurant} onChange={setField('restaurant')} required>{restaurants.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}</select></div>
                      <div className="field"><label>Section</label><input className="input" value={form.section} onChange={setField('section')} required /></div>
                    </div>
                    <div className="form-grid-2">
                      <div className="field"><label>Dish Name</label><input className="input" value={form.name} onChange={setField('name')} required /></div>
                      <div className="field"><label>Price (₹)</label><input type="number" step="0.01" className="input" value={form.price} onChange={setField('price')} required /></div>
                    </div>
                    <div className="form-grid-2">
                      <div className="field"><label>Upload Image</label><input type="file" accept="image/jpeg,image/png,image/webp" className="input" onChange={(e) => setImageFile(e.target.files?.[0] || null)} /></div>
                      <div className="field"><label>Or Image URL</label><input className="input" value={form.image_url} onChange={setField('image_url')} /></div>
                    </div>
                    <div className="field"><label>Description</label><textarea className="textarea" value={form.description} onChange={setField('description')} /></div>
                    <div style={{ display: 'flex', gap: 18, marginBottom: 16 }}>
                      <label><input type="checkbox" checked={form.is_veg} onChange={setField('is_veg')} /> Veg</label>
                      <label><input type="checkbox" checked={form.is_bestseller} onChange={setField('is_bestseller')} /> Bestseller</label>
                      <label><input type="checkbox" checked={form.is_available} onChange={setField('is_available')} /> Available</label>
                    </div>
                  </>
                )}

                {modal.type === 'category' && (
                  <>
                    <div className="form-grid-2">
                      <div className="field"><label>Name</label><input className="input" value={form.name} onChange={setField('name')} required /></div>
                      <div className="field"><label>Type</label><select className="select" value={form.category_type} onChange={setField('category_type')}><option value="product">Product</option><option value="food">Restaurant / Food</option></select></div>
                    </div>
                    <div className="field"><label>Description</label><textarea className="textarea" value={form.description} onChange={setField('description')} /></div>
                  </>
                )}

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                  <button type="button" className="btn btn-outline" onClick={() => setModal(null)}>Cancel</button>
                  <button type="submit" className="btn btn-accent" disabled={saving}>{saving ? 'Saving...' : modal.item ? 'Save Changes' : 'Create'}</button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
