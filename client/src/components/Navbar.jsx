import { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import Logo from './Logo.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    setOpen(false);
  }, []);

  const dashboardPath = user?.role === 'admin' ? '/admin' : user?.role === 'agent' ? '/agent' : '/login';

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Logo />

        <nav className="navbar-links" aria-label="Primary">
          <NavLink to="/track">Track a parcel</NavLink>
          <a href="/#services">Services</a>
          <a href="/#how-it-works">How it works</a>
          <Link to="/login">Staff portal</Link>
        </nav>

        <div className="navbar-actions">
          {user && (
            <Link to={dashboardPath} className="btn btn-ghost btn-sm navbar-dashboard">
              Dashboard
            </Link>
          )}
          <Link to="/book" className="btn btn-lime btn-sm">
            Book a pickup
          </Link>
          <button
            type="button"
            className="navbar-toggle"
            aria-label={open ? 'Close menu' : 'Open menu'}
            onClick={() => setOpen((value) => !value)}
          >
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {open && (
        <div className="navbar-mobile">
          <Link to="/track">Track a parcel</Link>
          <a href="/#services">Services</a>
          <a href="/#how-it-works">How it works</a>
          <Link to="/login">Staff portal</Link>
          {user && <Link to={dashboardPath}>Dashboard</Link>}
          <button
            type="button"
            className="btn btn-lime"
            onClick={() => {
              setOpen(false);
              navigate('/book');
            }}
          >
            Book a pickup
          </button>
        </div>
      )}
    </header>
  );
}
