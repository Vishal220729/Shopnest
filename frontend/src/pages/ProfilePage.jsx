import { useEffect, useState } from 'react';
import { KeyRound, LogOut, MapPin, Package, Plus, Trash2, User } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { apiFetch } from '../services/api';

export default function ProfilePage() {
  const { user, updateProfile, logout } = useAuth();
  const { showToast } = useCart();
  const navigate = useNavigate();

  const [profile, setProfile] = useState({
    first_name: user?.first_name || '',
    last_name: user?.last_name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    default_address: user?.default_address || '',
    city: user?.city || '',
    pincode: user?.pincode || '',
  });
  const [pw, setPw] = useState({ old_password: '', new_password: '', confirm_password: '' });
  const [addresses, setAddresses] = useState([]);
  const [newAddr, setNewAddr] = useState({ label: 'Home', full_name: user?.full_name || '', phone: user?.phone || '', address_line: '', city: '', pincode: '', is_default: true });

  const loadAddresses = () => apiFetch('/addresses/').then(setAddresses).catch(() => {});

  useEffect(() => {
    loadAddresses();
  }, []);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    try {
      await updateProfile(profile);
      showToast('Profile updated successfully');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleChangePw = async (e) => {
    e.preventDefault();
    try {
      const res = await apiFetch('/auth/change-password/', { method: 'POST', body: pw });
      setPw({ old_password: '', new_password: '', confirm_password: '' });
      showToast(res.message);
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleAddAddr = async (e) => {
    e.preventDefault();
    try {
      await apiFetch('/addresses/', { method: 'POST', body: newAddr });
      setNewAddr({ label: 'Home', full_name: user?.full_name || '', phone: user?.phone || '', address_line: '', city: '', pincode: '', is_default: false });
      showToast('Address saved');
      loadAddresses();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDeleteAddr = async (id) => {
    try {
      await apiFetch(`/addresses/${id}/`, { method: 'DELETE' });
      showToast('Address deleted');
      loadAddresses();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <div>
      <section className="page-hero">
        <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
          <div>
            <span className="eyebrow">Account Settings</span>
            <h1>{user?.full_name}</h1>
            <p>Role: <strong style={{ textTransform: 'uppercase', color: 'var(--accent)' }}>{user?.role}</strong> · {user?.email}</p>
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <Link to="/orders" className="btn btn-outline"><Package size={16} /> My Orders</Link>
            <button className="btn btn-danger" onClick={async () => { await logout(); navigate('/'); }}><LogOut size={16} /> Logout</button>
          </div>
        </div>
      </section>

      <div className="container section-pad" style={{ display: 'grid', gap: 24 }}>
        <div className="profile-grid">
          <div className="panel">
            <h2 style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '1.25rem', fontWeight: 800, color: 'var(--navy)', margin: '0 0 16px' }}>
              <User size={18} color="var(--accent)" /> Edit Profile
            </h2>
            <form onSubmit={handleSaveProfile}>
              <div className="form-grid-2">
                <div className="field"><label>First Name</label><input className="input" value={profile.first_name} onChange={(e) => setProfile({ ...profile, first_name: e.target.value })} /></div>
                <div className="field"><label>Last Name</label><input className="input" value={profile.last_name} onChange={(e) => setProfile({ ...profile, last_name: e.target.value })} /></div>
              </div>
              <div className="form-grid-2">
                <div className="field"><label>Email</label><input type="email" className="input" value={profile.email} onChange={(e) => setProfile({ ...profile, email: e.target.value })} /></div>
                <div className="field"><label>Phone</label><input className="input" value={profile.phone} onChange={(e) => setProfile({ ...profile, phone: e.target.value })} /></div>
              </div>
              <div className="field"><label>Default Address</label><input className="input" value={profile.default_address} onChange={(e) => setProfile({ ...profile, default_address: e.target.value })} /></div>
              <div className="form-grid-2">
                <div className="field"><label>City</label><input className="input" value={profile.city} onChange={(e) => setProfile({ ...profile, city: e.target.value })} /></div>
                <div className="field"><label>Pincode</label><input className="input" value={profile.pincode} onChange={(e) => setProfile({ ...profile, pincode: e.target.value })} /></div>
              </div>
              <button className="btn btn-primary">Save Profile</button>
            </form>
          </div>

          <div className="panel">
            <h2 style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '1.25rem', fontWeight: 800, color: 'var(--navy)', margin: '0 0 16px' }}>
              <KeyRound size={18} color="var(--accent)" /> Change Password
            </h2>
            <form onSubmit={handleChangePw}>
              <div className="field"><label>Current Password</label><input type="password" className="input" required value={pw.old_password} onChange={(e) => setPw({ ...pw, old_password: e.target.value })} /></div>
              <div className="field"><label>New Password</label><input type="password" className="input" required value={pw.new_password} onChange={(e) => setPw({ ...pw, new_password: e.target.value })} /></div>
              <div className="field"><label>Confirm New Password</label><input type="password" className="input" required value={pw.confirm_password} onChange={(e) => setPw({ ...pw, confirm_password: e.target.value })} /></div>
              <button className="btn btn-accent">Update Password</button>
            </form>
          </div>
        </div>

        {/* Saved Delivery Addresses */}
        <div className="panel">
          <h2 style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '1.25rem', fontWeight: 800, color: 'var(--navy)', margin: '0 0 16px' }}>
            <MapPin size={18} color="var(--accent)" /> Delivery Addresses
          </h2>
          <div className="profile-addresses-grid">
            <div style={{ display: 'grid', gap: 12, alignContent: addresses.length === 0 ? 'stretch' : 'start' }}>
              {addresses.length === 0 && (
                <div className="profile-empty-addr">
                  <div className="trust-icon" style={{ marginBottom: 12 }}><MapPin size={20} /></div>
                  <strong style={{ color: 'var(--navy)', fontSize: '0.98rem', marginBottom: 6 }}>No saved addresses yet</strong>
                  <span style={{ fontSize: '0.86rem', maxWidth: 300 }}>
                    Add your home, hostel, or office address on the right for faster Cash on Delivery checkout.
                  </span>
                </div>
              )}
              {addresses.map((a) => (
                <div key={a.id} style={{ padding: 14, border: '1px solid var(--border)', borderRadius: 12, display: 'flex', justifyContent: 'space-between', gap: 12 }}>
                  <div>
                    <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                      <strong style={{ color: 'var(--navy)' }}>{a.label}</strong>
                      {a.is_default && <span className="status-pill status-delivered">Default</span>}
                    </div>
                    <div style={{ fontSize: '0.86rem', color: 'var(--ink-secondary)', marginTop: 4 }}>{a.full_name} · {a.phone}</div>
                    <div style={{ fontSize: '0.84rem', color: 'var(--muted)' }}>{a.address_line}, {a.city} – {a.pincode}</div>
                  </div>
                  <button className="btn btn-danger btn-sm" onClick={() => handleDeleteAddr(a.id)}><Trash2 size={14} /></button>
                </div>
              ))}
            </div>
            <form onSubmit={handleAddAddr} style={{ background: 'var(--bg)', padding: 18, borderRadius: 12, border: '1px solid var(--border)' }}>
              <strong style={{ display: 'block', marginBottom: 12, color: 'var(--navy)' }}>Add New Address</strong>
              <div className="form-grid-2">
                <div className="field"><label>Label</label><input className="input" value={newAddr.label} onChange={(e) => setNewAddr({ ...newAddr, label: e.target.value })} required /></div>
                <div className="field"><label>Full Name</label><input className="input" value={newAddr.full_name} onChange={(e) => setNewAddr({ ...newAddr, full_name: e.target.value })} required /></div>
              </div>
              <div className="field"><label>Phone</label><input className="input" value={newAddr.phone} onChange={(e) => setNewAddr({ ...newAddr, phone: e.target.value })} required /></div>
              <div className="field"><label>Address Line</label><input className="input" value={newAddr.address_line} onChange={(e) => setNewAddr({ ...newAddr, address_line: e.target.value })} required /></div>
              <div className="form-grid-2">
                <div className="field"><label>City</label><input className="input" value={newAddr.city} onChange={(e) => setNewAddr({ ...newAddr, city: e.target.value })} required /></div>
                <div className="field"><label>Pincode</label><input className="input" value={newAddr.pincode} onChange={(e) => setNewAddr({ ...newAddr, pincode: e.target.value })} required /></div>
              </div>
              <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.84rem', marginBottom: 12 }}>
                <input type="checkbox" checked={newAddr.is_default} onChange={(e) => setNewAddr({ ...newAddr, is_default: e.target.checked })} /> Set as default
              </label>
              <button className="btn btn-primary btn-sm"><Plus size={14} /> Save Address</button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
