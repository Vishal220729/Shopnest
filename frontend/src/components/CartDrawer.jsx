import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Minus, Package, Plus, ShoppingCart, Store, Trash2, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { fallbackImage, formatINR } from '../services/api';

function CartRow({ item, busy, updateQty, removeItem }) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: 30 }}
      transition={{ duration: 0.18 }}
      className="cart-row"
    >
      <img
        src={item.display_image || fallbackImage(item.item_type)}
        alt={item.name}
        onError={(e) => {
          e.currentTarget.src = fallbackImage(item.item_type);
        }}
      />
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 6 }}>
          <strong style={{ fontSize: '0.88rem', color: 'var(--navy)', lineHeight: 1.3 }}>{item.name}</strong>
          <button
            onClick={() => removeItem(item.id)}
            disabled={busy}
            aria-label={`Remove ${item.name}`}
            style={{ border: 0, background: 'transparent', color: 'var(--muted)', padding: 2 }}
          >
            <Trash2 size={14} />
          </button>
        </div>
        <small style={{ color: 'var(--muted)', display: 'flex', alignItems: 'center', gap: 5, marginTop: 2 }}>
          {item.item_type === 'dish' && item.is_veg !== null && (
            <span className={`diet-mark ${item.is_veg ? '' : 'nonveg'}`} style={{ width: 12, height: 12 }} />
          )}
          {formatINR(item.unit_price)} each
        </small>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 8 }}>
          <div className="qty-control" style={{ height: 30 }}>
            <button disabled={busy} onClick={() => updateQty(item.id, item.quantity - 1)} aria-label="Decrease">
              <Minus size={12} />
            </button>
            <span>{item.quantity}</span>
            <button disabled={busy || item.quantity >= item.max_stock} onClick={() => updateQty(item.id, item.quantity + 1)} aria-label="Increase">
              <Plus size={12} />
            </button>
          </div>
          <strong className="tabular" style={{ fontSize: '0.9rem', color: 'var(--navy)' }}>{formatINR(item.line_total)}</strong>
        </div>
      </div>
    </motion.div>
  );
}

export default function CartDrawer() {
  const { user } = useAuth();
  const { cart, drawerOpen, setDrawerOpen, updateQty, removeItem, busy } = useCart();
  const navigate = useNavigate();

  const productItems = cart.product_items || [];
  const restaurantGroups = cart.restaurant_groups || [];

  const goCheckout = () => {
    setDrawerOpen(false);
    if (!user) navigate('/login?next=/checkout');
    else navigate('/checkout');
  };

  return (
    <AnimatePresence>
      {drawerOpen && (
        <>
          <motion.div className="backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setDrawerOpen(false)} />
          <motion.aside
            className="drawer"
            role="dialog"
            aria-label="Shopping cart"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 360, damping: 36 }}
          >
            <div className="drawer-header">
              <div>
                <h3>Your Cart ({cart.count})</h3>
                {cart.order_count_preview > 1 && (
                  <small style={{ color: 'var(--accent)', fontWeight: 700 }}>
                    Creates {cart.order_count_preview} separate orders at checkout
                  </small>
                )}
              </div>
              <button className="icon-btn" onClick={() => setDrawerOpen(false)} aria-label="Close cart">
                <X size={18} />
              </button>
            </div>

            <div className="drawer-body">
              {!user ? (
                <div className="empty-state" style={{ border: 'none', padding: '44px 12px' }}>
                  <ShoppingCart size={36} color="var(--muted)" />
                  <h3>Sign in to shop</h3>
                  <p>Keep products and restaurant dishes synced in your account.</p>
                  <button
                    className="btn btn-accent"
                    onClick={() => {
                      setDrawerOpen(false);
                      navigate('/login');
                    }}
                  >
                    Login
                  </button>
                </div>
              ) : cart.items.length === 0 ? (
                <div className="empty-state" style={{ border: 'none', padding: '44px 12px' }}>
                  <ShoppingCart size={36} color="var(--muted)" />
                  <h3>Your cart is empty</h3>
                  <p>Add everyday products or dishes from 42+ partner restaurants.</p>
                  <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
                    <button className="btn btn-primary btn-sm" onClick={() => { setDrawerOpen(false); navigate('/products'); }}>
                      Products
                    </button>
                    <button className="btn btn-outline btn-sm" onClick={() => { setDrawerOpen(false); navigate('/restaurants'); }}>
                      Restaurants
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  {productItems.length > 0 && (
                    <div>
                      <div className="cart-group-header">
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                          <Package size={14} color="var(--accent)" /> Shop Products
                        </span>
                        <span className="tabular">{formatINR(cart.product_subtotal)}</span>
                      </div>
                      <AnimatePresence initial={false}>
                        {productItems.map((item) => (
                          <CartRow key={item.id} item={item} busy={busy} updateQty={updateQty} removeItem={removeItem} />
                        ))}
                      </AnimatePresence>
                    </div>
                  )}

                  {restaurantGroups.map((group) => (
                    <div key={group.restaurant_id}>
                      <div className="cart-group-header" style={{ flexDirection: 'column', alignItems: 'stretch', gap: 2 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                            <Store size={14} color="var(--accent)" /> {group.restaurant_name}
                          </span>
                          <span className="tabular">{formatINR(group.subtotal)}</span>
                        </div>
                        <div style={{ fontSize: '0.68rem', fontWeight: 600, color: 'var(--muted)', textTransform: 'none', letterSpacing: 0 }}>
                          {group.estimated_time || '25–35 mins'} · {group.delivery_tier || 'Local'} · Delivery:{' '}
                          <strong style={{ color: Number(group.delivery_fee) === 0 ? 'var(--veg)' : 'var(--navy)' }}>
                            {Number(group.delivery_fee) === 0 ? 'FREE' : formatINR(group.delivery_fee)}
                          </strong>
                        </div>
                      </div>
                      <AnimatePresence initial={false}>
                        {group.items.map((item) => (
                          <CartRow key={item.id} item={item} busy={busy} updateQty={updateQty} removeItem={removeItem} />
                        ))}
                      </AnimatePresence>
                    </div>
                  ))}
                </>
              )}
            </div>

            {user && cart.items.length > 0 && (
              <div className="drawer-footer">
                <div className="summary-row">
                  <span>Subtotal</span>
                  <span className="tabular">{formatINR(cart.subtotal)}</span>
                </div>
                <div className="summary-row">
                  <span>Delivery Fees</span>
                  <span className="tabular" style={{ color: Number(cart.delivery_fee) === 0 ? 'var(--veg)' : 'inherit' }}>
                    {Number(cart.delivery_fee) === 0 ? 'Free' : formatINR(cart.delivery_fee)}
                  </span>
                </div>
                <div className="summary-row total">
                  <span>Total Amount</span>
                  <span className="tabular">{formatINR(cart.total)}</span>
                </div>
                <button className="btn btn-accent btn-lg" style={{ width: '100%', marginTop: 12 }} onClick={goCheckout}>
                  Checkout ({cart.order_count_preview} {cart.order_count_preview === 1 ? 'Order' : 'Orders'}) <ArrowRight size={17} />
                </button>
                <p style={{ textAlign: 'center', fontSize: '0.75rem', color: 'var(--muted)', margin: '8px 0 0' }}>
                  Cash on Delivery / Pay Later · Restaurant orders are kept separate
                </p>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
