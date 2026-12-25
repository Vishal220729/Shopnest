import { CheckCircle2, ShieldCheck, Store, Tag, Truck } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function AboutPage() {
  return (
    <div>
      <section className="page-hero">
        <div className="container">
          <span className="eyebrow">About SHOPNEST</span>
          <h1>One platform for shopping &amp; iconic dining.</h1>
          <p>
            SHOPNEST bridges everyday retail shopping and authentic regional restaurants across Tamil Nadu and Bengaluru in one fast, reliable platform.
          </p>
        </div>
      </section>

      <section className="container section-pad">
        <div className="trust-grid" style={{ marginBottom: 40 }}>
          {[
            { icon: Store, title: '42+ Restaurants', desc: 'From Chennai and Madurai to Coimbatore, Bengaluru, Erode, Villupuram & Thoothukudi.' },
            { icon: Truck, title: 'Fast & Reliable', desc: 'Orders go straight to each store or kitchen for quick, accurate doorstep delivery.' },
            { icon: Tag, title: 'Transparent Pricing', desc: 'Real menu prices, honest discounts, and zero hidden online convenience fees.' },
            { icon: ShieldCheck, title: 'Pay on Delivery', desc: 'Simple Cash on Delivery and Pay Later options with zero online card stress.' },
          ].map((b) => (
            <div key={b.title} className="trust-card">
              <div className="trust-icon"><b.icon size={20} /></div>
              <h3>{b.title}</h3>
              <p>{b.desc}</p>
            </div>
          ))}
        </div>

        <div className="panel" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 28, alignItems: 'center' }}>
          <div>
            <h2 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--navy)', margin: '0 0 12px' }}>Built for everyday convenience</h2>
            <p style={{ color: 'var(--ink-secondary)', margin: '0 0 16px' }}>
              SHOPNEST makes it effortless to pick up your favorite everyday gadgets, footwear, and lifestyle goods right alongside hot biryanis, crispy dosas, and regional sweets from South India's most loved kitchens.
            </p>
            <div style={{ display: 'grid', gap: 8, fontSize: '0.9rem', fontWeight: 600, color: 'var(--navy)' }}>
              {['Handpicked quality products with transparent pricing', '42+ iconic partner restaurants across 14+ cities', 'Easy Cash on Delivery & Pay Later checkout', 'Live order tracking & hassle-free cancellations'].map((t) => (
                <div key={t} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <CheckCircle2 size={16} color="var(--accent)" /> {t}
                </div>
              ))}
            </div>
            <div style={{ marginTop: 22, display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <Link to="/products" className="btn btn-primary">Explore Products</Link>
              <Link to="/restaurants" className="btn btn-accent">Browse Restaurants</Link>
            </div>
          </div>
          <img src="/images/hero_dining.jpg" alt="SHOPNEST experience" style={{ borderRadius: 16, width: '100%', height: 300, objectFit: 'cover' }} />
        </div>
      </section>
    </div>
  );
}
