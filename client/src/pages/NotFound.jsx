import { Link } from 'react-router-dom';
import { ArrowLeft, PackageX } from 'lucide-react';
import Logo from '../components/Logo.jsx';

export default function NotFound() {
  return (
    <div className="notfound-page">
      <Logo />
      <div className="notfound-card">
        <span className="notfound-icon">
          <PackageX size={36} />
        </span>
        <span className="eyebrow">404 — Parcel misplaced</span>
        <h1>This route doesn't exist.</h1>
        <p>The page you're looking for may have moved, or the address has a typo.</p>
        <div className="notfound-actions">
          <Link to="/" className="btn btn-lime">
            <ArrowLeft size={17} /> Back home
          </Link>
          <Link to="/track" className="btn btn-outline-dark">
            Track a parcel
          </Link>
        </div>
      </div>
    </div>
  );
}
