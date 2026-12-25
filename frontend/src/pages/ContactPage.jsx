import { useState } from 'react';
import { Mail, MapPin, Phone, Send, MessageCircle, ExternalLink } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { apiFetch } from '../services/api';

const WHATSAPP_NUMBER = '916382911459';
const WHATSAPP_MESSAGE = 'Hi SHOPNEST Support, I need help with my order.';
const WHATSAPP_URL = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(WHATSAPP_MESSAGE)}`;

export default function ContactPage() {
  const { showToast } = useCart();
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);

  const onChange = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await apiFetch('/contact/', { method: 'POST', body: form });
      setSent(true);
      setForm({ name: '', email: '', subject: '', message: '' });
      showToast(res.message);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <section className="page-hero">
        <div className="container">
          <span className="eyebrow">Get In Touch</span>
          <h1>Contact SHOPNEST</h1>
          <p>Questions about orders, restaurant partnerships, or feedback? Reach out and our support team will get back to you promptly.</p>
        </div>
      </section>

      <section className="container section-pad">
        <div className="checkout-grid">
          <div className="panel">
            <h2 style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--navy)', margin: '0 0 18px' }}>Send a message</h2>
            {sent && <div className="alert alert-success">Thank you! Your message has been saved and our team will reply soon.</div>}
            <form onSubmit={handleSubmit}>
              <div className="form-grid-2">
                <div className="field"><label>Your name</label><input className="input" value={form.name} onChange={onChange('name')} required /></div>
                <div className="field"><label>Email address</label><input type="email" className="input" value={form.email} onChange={onChange('email')} required /></div>
              </div>
              <div className="field"><label>Subject</label><input className="input" value={form.subject} onChange={onChange('subject')} required /></div>
              <div className="field"><label>Message</label><textarea className="textarea" rows={4} value={form.message} onChange={onChange('message')} required /></div>
              <button className="btn btn-accent btn-lg" disabled={submitting}>
                <Send size={16} /> {submitting ? 'Sending...' : 'Send Message'}
              </button>
            </form>
          </div>

          <div style={{ display: 'grid', gap: 16 }}>
            {[
              {
                icon: MapPin,
                title: 'Headquarters',
                text: 'M G R Street, Tambaram East, Chennai 600059',
                href: 'https://www.google.com/maps/search/?api=1&query=M+G+R+Street+Tambaram+East+Chennai+600059',
                external: true,
              },
              {
                icon: Mail,
                title: 'Support Email',
                text: 'vishalrr1086@gmail.com',
                href: 'mailto:vishalrr1086@gmail.com',
              },
              {
                icon: Phone,
                title: 'Phone Support',
                text: '+91 63829 11459 (9 AM – 9 PM IST)',
                href: 'tel:+916382911459',
              },
            ].map((c) => (
              <a
                key={c.title}
                href={c.href}
                target={c.external ? '_blank' : undefined}
                rel={c.external ? 'noopener noreferrer' : undefined}
                className="panel contact-info-card"
                style={{ display: 'flex', gap: 14, alignItems: 'flex-start', textDecoration: 'none' }}
              >
                <div className="trust-icon" style={{ marginBottom: 0, flexShrink: 0 }}><c.icon size={19} /></div>
                <div style={{ minWidth: 0 }}>
                  <strong style={{ display: 'block', color: 'var(--navy)' }}>{c.title}</strong>
                  <span style={{ color: 'var(--muted)', fontSize: '0.9rem', wordBreak: 'break-word' }}>{c.text}</span>
                </div>
              </a>
            ))}

            <div className="panel whatsapp-card">
              <div style={{ display: 'flex', gap: 14, alignItems: 'flex-start', marginBottom: 14 }}>
                <div className="whatsapp-icon-box" aria-hidden="true">
                  <MessageCircle size={20} />
                </div>
                <div>
                  <strong style={{ display: 'block', color: 'var(--navy)' }}>Chat on WhatsApp</strong>
                  <span style={{ color: 'var(--muted)', fontSize: '0.88rem' }}>
                    Instant help for orders, delivery updates &amp; restaurant queries on +91 63829 11459.
                  </span>
                </div>
              </div>
              <a
                href={WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-whatsapp btn-lg"
                style={{ width: '100%', justifyContent: 'center' }}
              >
                <MessageCircle size={18} />
                Connect on WhatsApp
                <ExternalLink size={15} />
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
