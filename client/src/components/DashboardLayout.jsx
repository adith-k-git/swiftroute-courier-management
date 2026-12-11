import { useEffect, useState } from 'react';
import { NavLink, Link, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowUpRight,
  LayoutDashboard,
  LogOut,
  Menu,
  PackageSearch,
  Route,
  Users,
  X,
} from 'lucide-react';
import Logo from './Logo.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { initials } from '../lib/format.js';

const NAV = {
  admin: [
    { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
    { to: '/admin/shipments', label: 'Shipments', icon: PackageSearch },
    { to: '/admin/agents', label: 'Delivery agents', icon: Users },
  ],
  agent: [{ to: '/agent', label: 'My route', icon: Route, end: true }],
};

export default function DashboardLayout({ title, subtitle, eyebrow, actions, children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    setSidebarOpen(false);
  }, [location.pathname]);

  const navigation = NAV[user?.role] || [];
  const roleLabel = user?.role === 'admin' ? 'Operations admin' : 'Delivery agent';

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="app-shell">
      {sidebarOpen && (
        <button
          type="button"
          className="sidebar-overlay"
          aria-label="Close navigation"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside className={`sidebar ${sidebarOpen ? 'is-open' : ''}`}>
        <div className="sidebar-head">
          <Logo />
          <button
            type="button"
            className="icon-btn sidebar-close"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close navigation"
          >
            <X size={20} />
          </button>
        </div>

        <div className="sidebar-role">
          <span className="sidebar-role-dot" />
          {roleLabel}
        </div>

        <nav className="sidebar-nav" aria-label="Dashboard">
          <span className="sidebar-label">Workspace</span>
          {navigation.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end} className="sidebar-link">
              <Icon size={18} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-foot">
          <Link to="/" className="sidebar-customer">
            <span>
              <small>Customer website</small>
              Track, book and get help
            </span>
            <ArrowUpRight size={17} />
          </Link>

          <div className="sidebar-user">
            <span className="avatar avatar-sm">{initials(user?.name)}</span>
            <span className="sidebar-user-copy">
              <strong>{user?.name}</strong>
              <small>{user?.email}</small>
            </span>
            <button type="button" className="icon-btn" onClick={handleLogout} aria-label="Sign out">
              <LogOut size={17} />
            </button>
          </div>
        </div>
      </aside>

      <div className="app-main">
        <header className="app-topbar">
          <button
            type="button"
            className="icon-btn mobile-menu-btn"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open navigation"
          >
            <Menu size={21} />
          </button>
          <div className="live-status">
            <span className="live-dot" />
            Live network
            <small>Updates sync in real time</small>
          </div>
          <div className="topbar-date">
            {new Date().toLocaleDateString('en-IN', {
              weekday: 'long',
              day: 'numeric',
              month: 'long',
            })}
          </div>
        </header>

        <main className="app-content">
          <div className="app-heading">
            <div>
              {eyebrow && <span className="eyebrow">{eyebrow}</span>}
              <h1>{title}</h1>
              {subtitle && <p>{subtitle}</p>}
            </div>
            {actions && <div className="app-heading-actions">{actions}</div>}
          </div>
          {children}
        </main>
      </div>
    </div>
  );
}
