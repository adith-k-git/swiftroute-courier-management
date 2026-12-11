import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  ShieldCheck,
  Sparkles,
  Truck,
} from 'lucide-react';
import Logo from '../components/Logo.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { getErrorMessage } from '../lib/api.js';

export default function Login() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (user) {
    return <Navigate to={user.role === 'admin' ? '/admin' : '/agent'} replace />;
  }

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      const signedIn = await login(email.trim(), password);
      navigate(signedIn.role === 'admin' ? '/admin' : '/agent', { replace: true });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <aside className="login-aside">
        <div className="hero-grid-lines" aria-hidden="true" />
        <div className="login-glow" aria-hidden="true" />
        <div className="login-aside-content">
          <Logo />
          <div className="login-aside-copy">
            <span className="eyebrow eyebrow-on-dark">
              <Sparkles size={13} /> Staff workspace
            </span>
            <h1>The control room behind every delivery.</h1>
            <p>
              Assign routes, move parcels through the network and close the loop with
              customer feedback — all in one live workspace.
            </p>
          </div>

          <div className="login-route-visual" aria-hidden="true">
            <div className="login-route-top">
              <span className="live-pill">
                <span /> Live dispatch
              </span>
              <small>Today, 11:42 AM</small>
            </div>
            <div className="login-route-row">
              <span className="login-route-dot" />
              <div>
                <strong>Mumbai hub</strong>
                <small>Pickup completed · 09:10 AM</small>
              </div>
              <CheckCircle2 size={18} className="success-ink" />
            </div>
            <div className="login-route-connector" />
            <div className="login-route-row is-active">
              <span className="login-route-dot" />
              <div>
                <strong>Pune hub</strong>
                <small>Out for delivery · 11:42 AM</small>
              </div>
              <Truck size={18} />
            </div>
            <div className="login-route-connector is-muted" />
            <div className="login-route-row is-muted">
              <span className="login-route-dot" />
              <div>
                <strong>Customer doorstep</strong>
                <small>Estimated 2:30 PM</small>
              </div>
            </div>
          </div>

          <div className="login-aside-foot">
            <ShieldCheck size={17} />
            Secure staff access · SwiftRoute Logistics
          </div>
        </div>
      </aside>

      <main className="login-main">
        <div className="login-panel">
          <Link to="/" className="back-link login-back">
            <ArrowLeft size={16} /> Back to website
          </Link>

          <div className="login-heading">
            <span className="eyebrow">Welcome back</span>
            <h2>Sign in to your workspace</h2>
            <p>Use your operations or delivery agent account to continue.</p>
          </div>

          {error && <div className="alert alert-error">{error}</div>}

          <form className="login-form" onSubmit={submit}>
            <label className="field">
              <span>Email address</span>
              <div className="input-icon">
                <Mail size={16} />
                <input
                  className="input"
                  type="email"
                  placeholder="you@swiftroute.in"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  required
                  autoComplete="email"
                />
              </div>
            </label>

            <label className="field">
              <span>Password</span>
              <div className="input-icon input-icon-action">
                <LockKeyhole size={16} />
                <input
                  className="input"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  required
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  className="input-action"
                  onClick={() => setShowPassword((value) => !value)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </label>

            <button type="submit" className="btn btn-lime btn-lg btn-block" disabled={loading}>
              {loading ? 'Signing in…' : 'Sign in'}
              {!loading && <ArrowRight size={18} />}
            </button>
          </form>

          <p className="login-footnote">
            Staff accounts are created by your operations administrator.
          </p>

          <p className="login-footnote">
            Customer looking to track a parcel?{' '}
            <Link to="/track">Track without signing in</Link>
          </p>
        </div>
      </main>
    </div>
  );
}
