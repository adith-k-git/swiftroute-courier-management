import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BellRing,
  Clock3,
  MapPin,
  PackageSearch,
  Route,
  ShieldCheck,
} from 'lucide-react';
import Navbar from '../components/Navbar.jsx';
import Footer from '../components/Footer.jsx';
import TrackForm from '../components/TrackForm.jsx';
import StatusBadge from '../components/StatusBadge.jsx';

const DEMO_SHIPMENTS = [
  {
    id: 'SR-261211-5B2R',
    label: 'Out for delivery · New Delhi → Noida',
    status: 'Out for Delivery',
  },
  {
    id: 'SR-261210-2M9Q',
    label: 'Dispatched · Mumbai → Bengaluru',
    status: 'Dispatched',
  },
  {
    id: 'SR-261209-7T3N',
    label: 'Delivered · Bengaluru → Hubballi',
    status: 'Delivered',
  },
  {
    id: 'SR-261211-8X4K',
    label: 'Booked · Mumbai → Pune',
    status: 'Booked',
  },
];

export default function TrackSearch() {
  return (
    <div className="site">
      <Navbar />
      <main className="public-page">
        <section className="track-search-band">
          <div className="hero-grid-lines" aria-hidden="true" />
          <div className="track-search-glow" aria-hidden="true" />
          <div className="container track-search-inner">
            <span className="eyebrow eyebrow-on-dark">
              <MapPin size={13} /> Live parcel tracking
            </span>
            <h1>Follow every mile.</h1>
            <p>
              Enter your tracking ID to see exactly where your parcel is, who is carrying
              it, and when it will arrive.
            </p>
            <TrackForm dark autoFocus />
            <div className="demo-chips">
              <span>Try a demo:</span>
              {DEMO_SHIPMENTS.slice(0, 3).map((item) => (
                <Link key={item.id} to={`/track/${item.id}`}>
                  {item.id}
                </Link>
              ))}
            </div>
          </div>
        </section>

        <section className="section">
          <div className="container">
            <div className="section-head centered-head">
              <span className="eyebrow">What you'll see</span>
              <h2>Real updates, not guesswork.</h2>
              <p>Every status change is recorded with a time, location and note.</p>
            </div>

            <div className="track-info-grid">
              <article className="track-info-card">
                <span className="info-icon">
                  <Route size={22} />
                </span>
                <h3>A clear route</h3>
                <p>Pickup city, destination and current progress, all on one simple timeline.</p>
              </article>
              <article className="track-info-card">
                <span className="info-icon">
                  <BellRing size={22} />
                </span>
                <h3>Live status</h3>
                <p>Pages update automatically when the operations team or agent moves your parcel.</p>
              </article>
              <article className="track-info-card">
                <span className="info-icon">
                  <ShieldCheck size={22} />
                </span>
                <h3>Private by default</h3>
                <p>Contact details are masked. Your tracking ID is all you need to check in.</p>
              </article>
            </div>

            <div className="demo-shipments-panel">
              <div className="demo-panel-head">
                <div>
                  <span className="eyebrow">Demo shipments</span>
                  <h3>Explore every stage of the journey</h3>
                </div>
                <PackageSearch size={26} />
              </div>
              <div className="demo-shipment-list">
                {DEMO_SHIPMENTS.map((shipment) => (
                  <Link to={`/track/${shipment.id}`} key={shipment.id} className="demo-shipment">
                    <div>
                      <code>{shipment.id}</code>
                      <span>{shipment.label}</span>
                    </div>
                    <StatusBadge status={shipment.status} />
                    <ArrowRight size={17} />
                  </Link>
                ))}
              </div>
            </div>

            <div className="track-help-line">
              <Clock3 size={18} />
              <span>
                Tracking not updating? Call <strong>+91 90000 12345</strong> between 8 AM and
                9 PM, or reply to your booking confirmation.
              </span>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
