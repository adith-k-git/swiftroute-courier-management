import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowRight,
  BadgeCheck,
  Box,
  CalendarDays,
  Check,
  CheckCircle2,
  Copy,
  IndianRupee,
  Mail,
  MapPin,
  Package,
  Phone,
  Scale,
  ShieldCheck,
  Sparkles,
  Timer,
  Truck,
  UserRound,
  Zap,
} from 'lucide-react';
import Navbar from '../components/Navbar.jsx';
import Footer from '../components/Footer.jsx';
import api, { getErrorMessage } from '../lib/api.js';
import {
  PARCEL_TYPES,
  SERVICES,
  calculateCharges,
  calculateEta,
  copyText,
  currency,
  formatDate,
} from '../lib/format.js';
import { useToast } from '../context/ToastContext.jsx';

const emptyParty = {
  name: '',
  phone: '',
  email: '',
  line: '',
  city: '',
  state: '',
  pincode: '',
};

const serviceIcons = { Standard: Package, Express: Zap, 'Same Day': Timer };

function PartyFields({ type, values, onChange }) {
  const isSender = type === 'sender';
  return (
    <div className="party-card">
      <div className="party-card-head">
        <span className={`party-icon ${isSender ? 'is-sender' : 'is-receiver'}`}>
          <MapPin size={18} />
        </span>
        <div>
          <h3>{isSender ? 'Pickup details' : 'Delivery details'}</h3>
          <p>{isSender ? 'Where should we collect the parcel?' : 'Where is it going?'}</p>
        </div>
      </div>

      <div className="form-grid">
        <label className="field field-span-2">
          <span>Full name</span>
          <div className="input-icon">
            <UserRound size={16} />
            <input
              className="input"
              placeholder="e.g. Rohan Verma"
              value={values.name}
              onChange={(event) => onChange('name', event.target.value)}
              required
              minLength={3}
            />
          </div>
        </label>
        <label className="field">
          <span>Mobile number</span>
          <div className="input-icon">
            <Phone size={16} />
            <input
              className="input"
              placeholder="10-digit mobile"
              value={values.phone}
              onChange={(event) => onChange('phone', event.target.value.replace(/\D/g, '').slice(0, 10))}
              required
              pattern="[6-9][0-9]{9}"
              inputMode="numeric"
              title="Enter a valid 10-digit Indian mobile number"
            />
          </div>
        </label>
        <label className="field">
          <span>Email <small>(optional)</small></span>
          <div className="input-icon">
            <Mail size={16} />
            <input
              className="input"
              type="email"
              placeholder="you@example.com"
              value={values.email}
              onChange={(event) => onChange('email', event.target.value)}
            />
          </div>
        </label>
        <label className="field field-span-2">
          <span>Address</span>
          <div className="input-icon">
            <MapPin size={16} />
            <input
              className="input"
              placeholder="House / street / area"
              value={values.line}
              onChange={(event) => onChange('line', event.target.value)}
              required
              minLength={3}
            />
          </div>
        </label>
        <label className="field">
          <span>City</span>
          <input
            className="input"
            placeholder="Mumbai"
            value={values.city}
            onChange={(event) => onChange('city', event.target.value)}
            required
            minLength={2}
          />
        </label>
        <label className="field">
          <span>State</span>
          <input
            className="input"
            placeholder="Maharashtra"
            value={values.state}
            onChange={(event) => onChange('state', event.target.value)}
            required
            minLength={2}
          />
        </label>
        <label className="field">
          <span>Pincode</span>
          <input
            className="input"
            placeholder="400020"
            value={values.pincode}
            onChange={(event) => onChange('pincode', event.target.value.replace(/\D/g, '').slice(0, 6))}
            required
            pattern="[0-9]{6}"
            inputMode="numeric"
            title="Enter a valid 6-digit pincode"
          />
        </label>
      </div>
    </div>
  );
}

export default function BookShipment() {
  const [searchParams] = useSearchParams();
  const initialService = SERVICES[searchParams.get('service')]
    ? searchParams.get('service')
    : 'Express';

  const [sender, setSender] = useState(emptyParty);
  const [receiver, setReceiver] = useState(emptyParty);
  const [parcel, setParcel] = useState({
    type: 'Parcel',
    weight: '1',
    description: '',
    declaredValue: '',
  });
  const [service, setService] = useState(initialService);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);
  const { success, error: toastError } = useToast();

  const updateParty = (setter) => (field, value) => {
    setter((current) => ({ ...current, [field]: value }));
  };

  const eta = useMemo(() => calculateEta(service), [service]);
  const charges = useMemo(
    () => calculateCharges(service, parcel.weight),
    [service, parcel.weight]
  );

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const payload = {
        sender: {
          name: sender.name.trim(),
          phone: sender.phone,
          email: sender.email.trim() || undefined,
          address: {
            line: sender.line.trim(),
            city: sender.city.trim(),
            state: sender.state.trim(),
            pincode: sender.pincode,
          },
        },
        receiver: {
          name: receiver.name.trim(),
          phone: receiver.phone,
          email: receiver.email.trim() || undefined,
          address: {
            line: receiver.line.trim(),
            city: receiver.city.trim(),
            state: receiver.state.trim(),
            pincode: receiver.pincode,
          },
        },
        parcel: {
          type: parcel.type,
          weight: Number(parcel.weight) || 0,
          description: parcel.description.trim(),
          declaredValue: Number(parcel.declaredValue) || 0,
        },
        service,
      };

      const { data } = await api.post('/shipments', payload);
      setResult(data.shipment);
      success('Booking confirmed. Your tracking ID is ready.');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const copyTracking = async () => {
    const copied = await copyText(result.trackingId);
    if (copied) success('Tracking ID copied.');
    else toastError('Could not copy. Please select and copy manually.');
  };

  return (
    <div className="site">
      <Navbar />

      {result ? (
        <main className="booking-success-page">
          <div className="container narrow">
            <div className="success-card">
              <span className="success-icon">
                <CheckCircle2 size={38} />
              </span>
              <span className="eyebrow">Booking confirmed</span>
              <h1>Your parcel is in good hands.</h1>
              <p className="success-lede">
                We have generated a tracking ID for this shipment. Save it — you can use
                it to follow every scan, right up to delivery.
              </p>

              <div className="tracking-id-panel">
                <span className="micro-label">Your tracking ID</span>
                <div>
                  <strong>{result.trackingId}</strong>
                  <button type="button" className="icon-btn icon-btn-light" onClick={copyTracking}>
                    <Copy size={18} />
                  </button>
                </div>
                <button type="button" className="copy-link" onClick={copyTracking}>
                  Tap to copy
                </button>
              </div>

              <div className="success-facts">
                <div>
                  <span>Service</span>
                  <strong>{result.service}</strong>
                </div>
                <div>
                  <span>Estimated delivery</span>
                  <strong>{formatDate(result.estimatedDelivery)}</strong>
                </div>
                <div>
                  <span>Charges</span>
                  <strong>{currency(result.charges)}</strong>
                </div>
                <div>
                  <span>Route</span>
                  <strong>
                    {result.sender.address.city} → {result.receiver.address.city}
                  </strong>
                </div>
              </div>

              <div className="success-actions">
                <Link to={`/track/${result.trackingId}`} className="btn btn-dark btn-lg">
                  Track this shipment <ArrowRight size={18} />
                </Link>
                <button
                  type="button"
                  className="btn btn-outline-dark btn-lg"
                  onClick={() => {
                    setResult(null);
                    setSender(emptyParty);
                    setReceiver(emptyParty);
                    setParcel({ type: 'Parcel', weight: '1', description: '', declaredValue: '' });
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                >
                  Book another parcel
                </button>
              </div>

              <div className="success-note">
                <Mail size={16} />
                A copy of this tracking ID will be shared with the contact details provided.
              </div>
            </div>
          </div>
        </main>
      ) : (
        <main className="public-page">
          <section className="page-band booking-band">
            <div className="container page-band-inner">
              <div>
                <span className="eyebrow eyebrow-on-dark">
                  <Sparkles size={13} /> Instant booking
                </span>
                <h1>Send it. We'll handle the rest.</h1>
                <p>
                  Tell us where it's going, choose a speed and get a tracking ID in
                  seconds. No account required.
                </p>
              </div>
              <div className="page-band-points">
                <span>
                  <ShieldCheck size={17} /> Safe handling
                </span>
                <span>
                  <Truck size={17} /> 42-city network
                </span>
                <span>
                  <BadgeCheck size={17} /> Live updates
                </span>
              </div>
            </div>
          </section>

          <div className="container booking-layout">
            <form className="booking-form" onSubmit={submit}>
              {error && <div className="alert alert-error">{error}</div>}

              <section className="form-section">
                <div className="form-section-head">
                  <span className="step-chip">01</span>
                  <div>
                    <h2>Route details</h2>
                    <p>Who is sending it, and who is receiving it?</p>
                  </div>
                </div>
                <div className="party-grid">
                  <PartyFields
                    type="sender"
                    values={sender}
                    onChange={updateParty(setSender)}
                  />
                  <PartyFields
                    type="receiver"
                    values={receiver}
                    onChange={updateParty(setReceiver)}
                  />
                </div>
              </section>

              <section className="form-section">
                <div className="form-section-head">
                  <span className="step-chip">02</span>
                  <div>
                    <h2>Parcel details</h2>
                    <p>Help us handle it the right way.</p>
                  </div>
                </div>

                <div className="form-grid">
                  <label className="field">
                    <span>Parcel type</span>
                    <div className="input-icon">
                      <Box size={16} />
                      <select
                        className="input"
                        value={parcel.type}
                        onChange={(event) => setParcel({ ...parcel, type: event.target.value })}
                      >
                        {PARCEL_TYPES.map((type) => (
                          <option key={type} value={type}>
                            {type}
                          </option>
                        ))}
                      </select>
                    </div>
                  </label>
                  <label className="field">
                    <span>Weight (kg)</span>
                    <div className="input-icon">
                      <Scale size={16} />
                      <input
                        className="input"
                        type="number"
                        min="0.1"
                        max="50"
                        step="0.1"
                        value={parcel.weight}
                        onChange={(event) => setParcel({ ...parcel, weight: event.target.value })}
                        required
                      />
                    </div>
                  </label>
                  <label className="field">
                    <span>Declared value <small>(optional)</small></span>
                    <div className="input-icon">
                      <IndianRupee size={16} />
                      <input
                        className="input"
                        type="number"
                        min="0"
                        step="1"
                        placeholder="0"
                        value={parcel.declaredValue}
                        onChange={(event) =>
                          setParcel({ ...parcel, declaredValue: event.target.value })
                        }
                      />
                    </div>
                  </label>
                  <label className="field field-span-2">
                    <span>What's inside? <small>(optional)</small></span>
                    <textarea
                      className="input textarea"
                      rows={3}
                      placeholder="e.g. Wireless headphones, packed in original box"
                      value={parcel.description}
                      maxLength={300}
                      onChange={(event) =>
                        setParcel({ ...parcel, description: event.target.value })
                      }
                    />
                  </label>
                </div>

                <div className="form-callout">
                  <ShieldCheck size={17} />
                  <span>
                    Fragile and high-value items are handled separately. Declaring the
                    value helps us protect your shipment.
                  </span>
                </div>
              </section>

              <section className="form-section">
                <div className="form-section-head">
                  <span className="step-chip">03</span>
                  <div>
                    <h2>Choose your speed</h2>
                    <p>All services include door-to-door tracking.</p>
                  </div>
                </div>

                <div className="service-options">
                  {Object.entries(SERVICES).map(([name, details]) => {
                    const Icon = serviceIcons[name];
                    const active = service === name;
                    return (
                      <label
                        key={name}
                        className={`service-option ${active ? 'is-selected' : ''}`}
                      >
                        <input
                          type="radio"
                          name="service"
                          value={name}
                          checked={active}
                          onChange={() => setService(name)}
                        />
                        <span className="service-option-top">
                          <span className="service-option-icon">
                            <Icon size={20} />
                          </span>
                          <span className="service-radio">
                            {active && <Check size={12} strokeWidth={3} />}
                          </span>
                        </span>
                        <strong>{name}</strong>
                        <small>{details.eta}</small>
                        <span className="service-option-price">
                          {currency(calculateCharges(name, parcel.weight))}
                        </span>
                        <span className="service-option-note">{details.blurb}</span>
                      </label>
                    );
                  })}
                </div>
              </section>

              <button type="submit" className="btn btn-lime btn-lg booking-submit-mobile" disabled={submitting}>
                {submitting ? 'Confirming…' : 'Confirm booking'}
                {!submitting && <ArrowRight size={18} />}
              </button>
            </form>

            <aside className="booking-summary">
              <div className="summary-card">
                <div className="summary-head">
                  <div>
                    <span className="micro-label">Booking summary</span>
                    <h2>{service}</h2>
                  </div>
                  <span className="summary-badge">{SERVICES[service].eta}</span>
                </div>

                <div className="summary-route">
                  <div>
                    <span className="route-dot" />
                    <div>
                      <small>Pickup</small>
                      <strong>{sender.city || 'Your city'}</strong>
                    </div>
                  </div>
                  <span className="summary-route-line" />
                  <div>
                    <span className="route-dot is-destination" />
                    <div>
                      <small>Drop</small>
                      <strong>{receiver.city || 'Destination'}</strong>
                    </div>
                  </div>
                </div>

                <div className="summary-lines">
                  <div>
                    <span>Parcel</span>
                    <strong>{parcel.type}</strong>
                  </div>
                  <div>
                    <span>Weight</span>
                    <strong>{parcel.weight || 0} kg</strong>
                  </div>
                  <div>
                    <span>Pickup</span>
                    <strong>Doorstep</strong>
                  </div>
                  <div>
                    <span>Estimated delivery</span>
                    <strong>{formatDate(eta)}</strong>
                  </div>
                </div>

                <div className="summary-total">
                  <span>
                    Total
                    <small>Taxes included</small>
                  </span>
                  <strong>{currency(charges)}</strong>
                </div>

                <button
                  type="submit"
                  className="btn btn-lime btn-lg btn-block"
                  disabled={submitting}
                  onClick={submit}
                >
                  {submitting ? 'Confirming…' : 'Confirm booking'}
                  {!submitting && <ArrowRight size={18} />}
                </button>

                <p className="summary-note">
                  <CalendarDays size={14} /> Pay on pickup. You'll receive a tracking ID
                  instantly.
                </p>
              </div>

              <div className="summary-help">
                <span className="summary-help-icon">
                  <Phone size={18} />
                </span>
                <div>
                  <strong>Need a hand?</strong>
                  <p>Call +91 90000 12345 · 8 AM – 9 PM</p>
                </div>
              </div>
            </aside>
          </div>
        </main>
      )}

      <Footer />
    </div>
  );
}
