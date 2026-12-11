import { Link } from 'react-router-dom';
import Logo from './Logo.jsx';
import { Mail, MapPin, Phone } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-main">
        <div className="footer-brand">
          <Logo />
          <p>
            A smarter courier network for people and businesses that care about every
            mile. Book, route and track — all in one place.
          </p>
          <div className="footer-contact">
            <span>
              <Phone size={15} /> +91 90000 12345
            </span>
            <span>
              <Mail size={15} /> hello@swiftroute.in
            </span>
            <span>
              <MapPin size={15} /> Mumbai · Delhi · Bengaluru · Chennai
            </span>
          </div>
        </div>

        <div className="footer-col">
          <h4>Company</h4>
          <Link to="/">Home</Link>
          <a href="/#services">Services</a>
          <a href="/#how-it-works">How it works</a>
          <Link to="/login">Staff portal</Link>
        </div>

        <div className="footer-col">
          <h4>Ship with us</h4>
          <Link to="/book">Book a pickup</Link>
          <Link to="/track">Track a shipment</Link>
          <Link to="/book">Business accounts</Link>
          <Link to="/login">Delivery partners</Link>
        </div>

        <div className="footer-col footer-support">
          <h4>Support</h4>
          <Link to="/track">Track a shipment</Link>
          <Link to="/book">Delivery help</Link>
          <a href="mailto:hello@swiftroute.in">Email support</a>
          <a href="tel:+919000012345">Call +91 90000 12345</a>
        </div>
      </div>

      <div className="container footer-bottom">
        <span>© {new Date().getFullYear()} SwiftRoute Logistics. Built as a BCA project.</span>
        <span className="footer-legal">Privacy · Terms · Support</span>
      </div>
    </footer>
  );
}
