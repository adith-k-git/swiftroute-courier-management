import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BadgeCheck,
  Boxes,
  Clock3,
  MapPin,
  Package,
  Route,
  ShieldCheck,
  Timer,
  Truck,
  Zap,
} from 'lucide-react';
import Navbar from '../components/Navbar.jsx';
import Footer from '../components/Footer.jsx';
import TrackForm from '../components/TrackForm.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import RatingStars from '../components/RatingStars.jsx';
import { STATUS_FLOW, initials } from '../lib/format.js';

const SERVICES = [
  {
    name: 'Standard',
    icon: Package,
    price: 49,
    eta: '4–5 business days',
    desc: 'The dependable everyday choice for documents and parcels across India.',
    perks: ['Doorstep pickup', 'Full tracking history', 'Proof of delivery'],
  },
  {
    name: 'Express',
    icon: Zap,
    price: 99,
    eta: '2 business days',
    desc: 'Priority movement through our network when a little speed goes a long way.',
    perks: ['Priority handling', 'Faster hub transfers', 'Delivery updates'],
    featured: true,
  },
  {
    name: 'Same Day',
    icon: Timer,
    price: 199,
    eta: 'Today by 9 PM',
    desc: 'For the moments that cannot wait — delivered within the city, today.',
    perks: ['Fastest dispatch', 'Dedicated rider', 'Live agent updates'],
  },
];

const STEPS = [
  {
    number: '01',
    icon: Boxes,
    title: 'Book in under a minute',
    copy: 'Add the pickup and drop details, choose a speed, and confirm. Your tracking ID is generated instantly.',
  },
  {
    number: '02',
    icon: Route,
    title: 'We route and assign',
    copy: 'Our operations team assigns the nearest delivery agent and moves your parcel through the network.',
  },
  {
    number: '03',
    icon: MapPin,
    title: 'Follow every scan',
    copy: 'Track the journey from pickup to doorstep with live status updates and a complete activity timeline.',
  },
];

export default function Home() {
  return (
    <div className="site">
      <Navbar />

      <main>
        <section className="hero">
          <div className="hero-grid-lines" aria-hidden="true" />
          <div className="hero-glow hero-glow-one" aria-hidden="true" />
          <div className="hero-glow hero-glow-two" aria-hidden="true" />
          <div className="container hero-inner">
            <div className="hero-copy">
              <span className="eyebrow eyebrow-on-dark">
                <span className="eyebrow-dot" />
                Now delivering across 42 Indian cities
              </span>
              <h1>
                Every parcel.
                <br />
                Every mile.
                <br />
                <span className="lime-text">In sync.</span>
              </h1>
              <p className="hero-lede">
                From the first pickup scan to the final signature — one calm, connected
                place to book, route and track every delivery.
              </p>
              <div className="hero-actions">
                <Link to="/book" className="btn btn-lime btn-lg">
                  Send a parcel <ArrowRight size={18} />
                </Link>
                <a href="#how-it-works" className="btn btn-outline-light btn-lg">
                  See how it works
                </a>
              </div>
              <div className="hero-trust">
                <div className="avatar-stack" aria-hidden="true">
                  <span className="avatar avatar-ring">PS</span>
                  <span className="avatar avatar-ring">AM</span>
                  <span className="avatar avatar-ring">NK</span>
                  <span className="avatar avatar-ring avatar-more">+12k</span>
                </div>
                <div>
                  <RatingStars value={5} readonly size={14} />
                  <span>Rated 4.9/5 by shippers</span>
                </div>
              </div>
            </div>

            <div className="hero-visual">
              <div className="hero-track-card">
                <div className="track-card-head">
                  <div>
                    <span className="micro-label">Live tracking</span>
                    <h3>Where is my parcel?</h3>
                  </div>
                  <span className="live-pill">
                    <span /> Live
                  </span>
                </div>

                <TrackForm dark />

                <Link to="/track/SR-261211-5B2R" className="track-preview">
                  <div className="preview-head">
                    <code>SR-261211-5B2R</code>
                    <StatusBadge status="Out for Delivery" />
                  </div>
                  <div className="preview-route">
                    <span>
                      <small>From</small>
                      New Delhi
                    </span>
                    <div className="preview-line">
                      <span className="preview-truck">
                        <Truck size={16} />
                      </span>
                    </div>
                    <span className="align-right">
                      <small>To</small>
                      Noida
                    </span>
                  </div>
                  <div className="preview-progress">
                    <span style={{ width: '78%' }} />
                  </div>
                  <div className="preview-steps">
                    {STATUS_FLOW.slice(0, 3).map((status) => (
                      <span key={status} className="is-complete">
                        <BadgeCheck size={13} /> {status === 'Out for Delivery' ? 'Out for delivery' : status}
                      </span>
                    ))}
                    <span className="is-pending">Delivered</span>
                  </div>
                  <div className="preview-agent">
                    <span className="avatar avatar-xs">AM</span>
                    <span>
                      <strong>Arjun Mehta</strong>
                      <small>Assigned rider · 3.2 km away</small>
                    </span>
                    <span className="preview-eta">ETA 6:40 PM</span>
                  </div>
                </Link>

                <div className="track-card-foot">
                  <ShieldCheck size={16} />
                  No signup needed · Updates refresh in real time
                </div>
              </div>

              <div className="floating-stat floating-stat-a">
                <span className="floating-icon">
                  <Clock3 size={18} />
                </span>
                <div>
                  <strong>99.4%</strong>
                  <span>on-time delivery</span>
                </div>
              </div>
              <div className="floating-stat floating-stat-b">
                <span className="floating-icon">
                  <Package size={18} />
                </span>
                <div>
                  <strong>24k+</strong>
                  <span>parcels moved</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="proof-strip">
          <div className="container proof-grid">
            <div>
              <strong>12k+</strong>
              <span>happy shippers</span>
            </div>
            <div>
              <strong>42</strong>
              <span>cities connected</span>
            </div>
            <div>
              <strong>99.4%</strong>
              <span>on-time delivery</span>
            </div>
            <div>
              <strong>4.9/5</strong>
              <span>average rating</span>
            </div>
          </div>
        </section>

        <section className="section services-section" id="services">
          <div className="container">
            <div className="section-head split-head">
              <div>
                <span className="eyebrow">Services</span>
                <h2>One network. Three speeds.</h2>
                <p>Pick the pace that fits the parcel. Every option includes live tracking.</p>
              </div>
              <Link to="/book" className="btn btn-outline-dark">
                Book a pickup <ArrowRight size={17} />
              </Link>
            </div>

            <div className="service-grid">
              {SERVICES.map((service) => {
                const Icon = service.icon;
                return (
                  <article
                    key={service.name}
                    className={`service-card ${service.featured ? 'is-featured' : ''}`}
                  >
                    {service.featured && <span className="popular-tag">Most popular</span>}
                    <span className="service-icon">
                      <Icon size={24} />
                    </span>
                    <div className="service-title-row">
                      <h3>{service.name}</h3>
                      <span className="service-price">
                        <small>from</small> ₹{service.price}
                      </span>
                    </div>
                    <p className="service-eta">
                      <Clock3 size={14} /> {service.eta}
                    </p>
                    <p className="service-desc">{service.desc}</p>
                    <ul className="service-perks">
                      {service.perks.map((perk) => (
                        <li key={perk}>
                          <BadgeCheck size={15} /> {perk}
                        </li>
                      ))}
                    </ul>
                    <Link
                      to={`/book?service=${encodeURIComponent(service.name)}`}
                      className={`btn btn-block ${service.featured ? 'btn-lime' : 'btn-dark'}`}
                    >
                      Choose {service.name}
                    </Link>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        <section className="section how-section" id="how-it-works">
          <div className="container how-grid">
            <div className="how-copy">
              <span className="eyebrow">How it works</span>
              <h2>Less wondering. More arriving.</h2>
              <p>
                We built SwiftRoute around the three questions every shipper asks: where
                is it, who has it, and when will it arrive?
              </p>
              <div className="how-quote">
                <RatingStars value={5} readonly size={14} />
                <blockquote>
                  “The first courier experience that felt like a product, not a paperwork
                  exercise.”
                </blockquote>
                <span>— Meera J., small business owner</span>
              </div>
            </div>

            <div className="how-steps">
              {STEPS.map((step) => {
                const Icon = step.icon;
                return (
                  <article className="how-step" key={step.number}>
                    <span className="how-number">{step.number}</span>
                    <span className="how-icon">
                      <Icon size={21} />
                    </span>
                    <div>
                      <h3>{step.title}</h3>
                      <p>{step.copy}</p>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        <section className="ops-section">
          <div className="container ops-grid">
            <div className="ops-copy">
              <span className="eyebrow eyebrow-on-dark">Inside the control room</span>
              <h2>Your fleet, finally in one place.</h2>
              <p>
                Assign riders, advance shipment statuses and keep an eye on every route
                from a single operations dashboard. Agents get a focused delivery view —
                nothing they don't need.
              </p>
              <ul className="ops-list">
                <li>
                  <BadgeCheck size={17} /> One-click delivery agent assignment
                </li>
                <li>
                  <BadgeCheck size={17} /> A guided four-step status workflow
                </li>
                <li>
                  <BadgeCheck size={17} /> Live customer ratings and feedback
                </li>
              </ul>
              <Link to="/login" className="btn btn-lime">
                Explore the demo dashboard <ArrowRight size={17} />
              </Link>
            </div>

            <div className="ops-mock" aria-hidden="true">
              <div className="ops-mock-top">
                <span className="ops-mock-brand">
                  <span className="ops-mark" /> SwiftRoute
                </span>
                <span className="live-pill">
                  <span /> Live
                </span>
              </div>
              <div className="ops-mock-stats">
                <div>
                  <small>Active</small>
                  <strong>28</strong>
                  <span className="trend-up">+12%</span>
                </div>
                <div>
                  <small>Delivered</small>
                  <strong>184</strong>
                  <span className="trend-up">+8%</span>
                </div>
                <div>
                  <small>Avg. rating</small>
                  <strong>4.8</strong>
                  <span className="muted">/ 5</span>
                </div>
              </div>
              <div className="ops-mock-chart">
                {[36, 52, 44, 68, 58, 82, 72].map((height, index) => (
                  <span key={index} style={{ height: `${height}%` }} />
                ))}
              </div>
              <div className="ops-mock-list">
                {[
                  ['SR-261211-5B2R', 'Out for Delivery', 'AM'],
                  ['SR-261210-2M9Q', 'Dispatched', 'PS'],
                  ['SR-261209-7T3N', 'Delivered', 'NK'],
                ].map(([id, status, avatar]) => (
                  <div key={id} className="ops-mock-row">
                    <span className="avatar avatar-xs">{avatar}</span>
                    <div>
                      <code>{id}</code>
                      <StatusBadge status={status} />
                    </div>
                    <span className="ops-row-arrow">→</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="section">
          <div className="container cta-card">
            <div>
              <span className="eyebrow">Ready when you are</span>
              <h2>Give your next parcel a better journey.</h2>
              <p>Book in under a minute. Track every step. No account required.</p>
            </div>
            <div className="cta-actions">
              <Link to="/book" className="btn btn-lime btn-lg">
                Book a pickup <ArrowRight size={18} />
              </Link>
              <Link to="/track" className="btn btn-outline-light btn-lg">
                Track a parcel
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
