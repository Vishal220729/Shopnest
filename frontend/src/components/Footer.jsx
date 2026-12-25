import { Link } from 'react-router-dom';
import { Banknote, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';

const WHATSAPP_URL = `https://wa.me/916382911459?text=${encodeURIComponent(
  'Hi SHOPNEST Support, I need help with my order.'
)}`;

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div className="footer-grid">
          <div className="footer-brand-col">
            <Link to="/" className="footer-brand-row" aria-label="SHOPNEST Home">
              <img
                src="/images/shopnest-icon.png"
                alt="ShopNest"
                className="footer-brand-icon"
              />
              <span className="footer-brand-text">
                SHOP<span>NEST</span>
              </span>
            </Link>
            <p className="footer-tagline">
              Unified Multi-Vendor E-Commerce &amp; Food Ordering Platform connecting everyday products and 42+ iconic South Indian restaurants in one seamless experience.
            </p>
            <div className="footer-cod-badge">
              <Banknote size={15} />
              <span>Cash on Delivery &amp; Pay Later</span>
            </div>
          </div>

          <div className="footer-col">
            <h4>Shop &amp; Dine</h4>
            <Link to="/products">All Products</Link>
            <Link to="/restaurants">Restaurants &amp; Menus</Link>
            <Link to="/about">About SHOPNEST</Link>
            <Link to="/contact">Contact Us</Link>
          </div>

          <div className="footer-col">
            <h4>Popular Cuisines</h4>
            <Link to="/restaurants?cuisine=South%20Indian%20Veg">South Indian Veg</Link>
            <Link to="/restaurants?cuisine=Biryani">Biryani</Link>
            <Link to="/restaurants?cuisine=Chettinad">Chettinad</Link>
            <Link to="/restaurants?cuisine=Kongu%20Cuisine">Kongu Cuisine</Link>
            <Link to="/restaurants?cuisine=Madurai%20Special">Madurai Special</Link>
          </div>

          <div className="footer-col">
            <h4>Cities We Serve</h4>
            <Link to="/restaurants?city=Chennai">Chennai &amp; Madurai</Link>
            <Link to="/restaurants?city=Coimbatore">Coimbatore &amp; Erode</Link>
            <Link to="/restaurants?city=Bengaluru">Bengaluru &amp; Salem</Link>
            <Link to="/restaurants?city=Villupuram">Villupuram &amp; Thoothukudi</Link>
            <Link to="/restaurants?city=Kallakurichi">Kallakurichi &amp; Thanjavur</Link>
          </div>

          <div className="footer-col footer-contact-col">
            <h4>Contact &amp; Support</h4>
            <a
              href="https://www.google.com/maps/search/?api=1&query=M+G+R+Street+Tambaram+East+Chennai+600059"
              target="_blank"
              rel="noopener noreferrer"
              className="footer-contact-item"
            >
              <MapPin size={15} />
              <span>M G R Street, Tambaram East, Chennai 600059</span>
            </a>
            <a href="tel:+916382911459" className="footer-contact-item">
              <Phone size={15} />
              <span>+91 63829 11459</span>
            </a>
            <a href="mailto:vishalrr1086@gmail.com" className="footer-contact-item">
              <Mail size={15} />
              <span>vishalrr1086@gmail.com</span>
            </a>
            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="footer-wa-btn"
            >
              <MessageCircle size={15} />
              <span>Chat on WhatsApp</span>
            </a>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© 2026 SHOPNEST. All rights reserved.</span>
          <span>Fresh Food · Quality Products · Cash on Delivery</span>
        </div>
      </div>
    </footer>
  );
}
