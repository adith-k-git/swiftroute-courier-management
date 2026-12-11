import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Check,
  CheckCircle2,
  Clock3,
  Copy,
  IndianRupee,
  LockKeyhole,
  MapPin,
  MessageSquareText,
  Package,
  PackageX,
  Phone,
  Truck,
  UserRound,
  Wifi,
  WifiOff,
} from 'lucide-react';
import Navbar from '../components/Navbar.jsx';
import Footer from '../components/Footer.jsx';
import TrackForm from '../components/TrackForm.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import TrackingProgress from '../components/TrackingProgress.jsx';
import ShipmentTimeline from '../components/ShipmentTimeline.jsx';
import RatingStars from '../components/RatingStars.jsx';
import api, { getErrorMessage } from '../lib/api.js';
import { getSocket } from '../lib/socket.js';
import {
  STATUS_META,
  copyText,
  currency,
  formatDate,
  formatDateTime,
  initials,
} from '../lib/format.js';
import { useToast } from '../context/ToastContext.jsx';

export default function TrackShipment() {
  const { trackingId } = useParams();
  const id = String(trackingId || '').toUpperCase();
  const [shipment, setShipment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [connected, setConnected] = useState(getSocket().connected);
  const [liveFlash, setLiveFlash] = useState(false);
  const [copied, setCopied] = useState(false);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [submittingFeedback, setSubmittingFeedback] = useState(false);
  const flashTimer = useRef(null);
  const { success, error: toastError } = useToast();

  const load = useCallback(
    async ({ quiet = false } = {}) => {
      if (!quiet) setLoading(true);
      setError('');
      try {
        const { data } = await api.get(`/shipments/track/${encodeURIComponent(id)}`);
        setShipment(data.shipment);
      } catch (err) {
        setError(getErrorMessage(err));
        setShipment(null);
      } finally {
        if (!quiet) setLoading(false);
      }
    },
    [id]
  );

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    const socket = getSocket();
    const onConnect = () => setConnected(true);
    const onDisconnect = () => setConnected(false);
    const onUpdate = (payload) => {
      if (String(payload.trackingId).toUpperCase() !== id) return;
      setLiveFlash(true);
      load({ quiet: true });
      window.clearTimeout(flashTimer.current);
      flashTimer.current = window.setTimeout(() => setLiveFlash(false), 4500);
    };

    socket.on('connect', onConnect);
    socket.on('disconnect', onDisconnect);
    socket.on('shipment:update', onUpdate);
    if (socket.connected) setConnected(true);

    return () => {
      socket.off('connect', onConnect);
      socket.off('disconnect', onDisconnect);
      socket.off('shipment:update', onUpdate);
      window.clearTimeout(flashTimer.current);
    };
  }, [id, load]);

  useEffect(() => {
    if (shipment?.feedback?.rating) setRating(shipment.feedback.rating);
  }, [shipment?.feedback?.rating]);

  const copyId = async () => {
    const copiedOk = await copyText(id);
    if (copiedOk) {
      setCopied(true);
      success('Tracking ID copied.');
      window.setTimeout(() => setCopied(false), 2200);
    } else {
      toastError('Could not copy. Please select and copy manually.');
    }
  };

  const submitFeedback = async (event) => {
    event.preventDefault();
    if (!rating) {
      toastError('Choose a star rating before submitting.');
      return;
    }
    setSubmittingFeedback(true);
    try {
      const { data } = await api.post(`/shipments/track/${encodeURIComponent(id)}/feedback`, {
        rating,
        comment,
      });
      setShipment(data.shipment);
      success(data.message);
    } catch (err) {
      toastError(getErrorMessage(err));
    } finally {
      setSubmittingFeedback(false);
    }
  };

  return (
    <div className="site">
      <Navbar />

      <section className="track-band">
        <div className="container">
          <div className="track-band-top">
            <Link to="/track" className="back-link">
              <ArrowLeft size={16} /> All shipments
            </Link>
            <span className={`connection-pill ${connected ? 'is-online' : ''}`}>
              {connected ? <Wifi size={13} /> : <WifiOff size={13} />}
              {connected ? 'Live updates on' : 'Reconnecting…'}
            </span>
          </div>
          <div className="track-band-grid">
            <div>
              <span className="eyebrow eyebrow-on-dark">
                <Package size={13} /> Shipment journey
              </span>
              <h1>{loading ? 'Loading shipment…' : shipment?.trackingId || 'Track a parcel'}</h1>
              <p>
                {shipment
                  ? `${shipment.sender.address.city} → ${shipment.receiver.address.city} · ${shipment.service}`
                  : 'Enter a tracking ID below to follow a parcel.'}
              </p>
            </div>
            <div className="track-band-form">
              <TrackForm dark compact />
            </div>
          </div>
        </div>
      </section>

      <main className="public-page track-page">
        <div className="container">
          {liveFlash && (
            <div className="live-toast">
              <span className="live-dot" />
              New scan received — shipment details updated.
            </div>
          )}

          {loading ? (
            <div className="track-skeleton">
              <div className="skeleton skeleton-hero" />
              <div className="skeleton-grid">
                <div className="skeleton skeleton-block" />
                <div className="skeleton skeleton-side" />
              </div>
            </div>
          ) : error || !shipment ? (
            <div className="track-not-found">
              <span className="not-found-icon">
                <PackageX size={34} />
              </span>
              <h2>We couldn't find that shipment</h2>
              <p>{error || 'Please check the tracking ID and try again.'}</p>
              <TrackForm />
              <p className="tracking-format">
                Tracking IDs look like <code>SR-261211-5B2R</code>.
              </p>
            </div>
          ) : (
            <div className="track-layout">
              <div className="track-main">
                <section className="track-overview-card">
                  <div className="track-overview-head">
                    <div>
                      <span className="micro-label">Tracking ID</span>
                      <div className="track-id-line">
                        <h2>{shipment.trackingId}</h2>
                        <button type="button" className="icon-btn" onClick={copyId} aria-label="Copy tracking ID">
                          {copied ? <Check size={17} /> : <Copy size={17} />}
                        </button>
                      </div>
                    </div>
                    <StatusBadge status={shipment.status} />
                  </div>

                  <TrackingProgress status={shipment.status} />

                  <div className={`status-note tone-${STATUS_META[shipment.status]?.tone || 'blue'}`}>
                    <span className="status-note-icon">
                      {shipment.status === 'Delivered' ? <CheckCircle2 size={20} /> : <Truck size={20} />}
                    </span>
                    <div>
                      <strong>{STATUS_META[shipment.status]?.label}</strong>
                      <p>{STATUS_META[shipment.status]?.help}</p>
                    </div>
                    <span className="status-note-time">
                      Updated {formatDateTime(shipment.statusHistory?.at(-1)?.at)}
                    </span>
                  </div>

                  <div className="journey-route">
                    <div className="journey-end">
                      <span className="journey-dot" />
                      <div>
                        <span className="micro-label">Picked up from</span>
                        <strong>{shipment.sender.address.city}</strong>
                        <small>
                          {shipment.sender.address.state} · {shipment.sender.name}
                        </small>
                      </div>
                    </div>
                    <div className="journey-line">
                      <span className="journey-line-base" />
                      <span className={`journey-line-fill status-${shipment.status.replaceAll(' ', '-').toLowerCase()}`} />
                      <span className="journey-truck">
                        <Truck size={17} />
                      </span>
                    </div>
                    <div className="journey-end align-right">
                      <span className="journey-dot is-destination" />
                      <div>
                        <span className="micro-label">Delivering to</span>
                        <strong>{shipment.receiver.address.city}</strong>
                        <small>
                          {shipment.receiver.address.state} · {shipment.receiver.name}
                        </small>
                      </div>
                    </div>
                  </div>

                  <div className="track-meta-row">
                    <div>
                      <CalendarDays size={18} />
                      <span>
                        Estimated delivery
                        <strong>{formatDate(shipment.estimatedDelivery)}</strong>
                      </span>
                    </div>
                    <div>
                      <Clock3 size={18} />
                      <span>
                        Service
                        <strong>{shipment.service}</strong>
                      </span>
                    </div>
                    <div>
                      <IndianRupee size={18} />
                      <span>
                        Shipping charges
                        <strong>{currency(shipment.charges)}</strong>
                      </span>
                    </div>
                  </div>
                </section>

                <section className="track-activity-card">
                  <div className="card-head">
                    <div>
                      <span className="micro-label">Scan history</span>
                      <h2>Shipment activity</h2>
                    </div>
                    <span className="activity-count">
                      {shipment.statusHistory.length} update
                      {shipment.statusHistory.length === 1 ? '' : 's'}
                    </span>
                  </div>
                  <ShipmentTimeline history={shipment.statusHistory} />
                </section>
              </div>

              <aside className="track-aside">
                <section className="track-side-card agent-card">
                  <div className="card-head compact-head">
                    <div>
                      <span className="micro-label">On the ground</span>
                      <h3>Delivery agent</h3>
                    </div>
                    <UserRound size={20} />
                  </div>

                  {shipment.assignedAgent ? (
                    <>
                      <div className="agent-profile">
                        <span className="avatar avatar-lg">{initials(shipment.assignedAgent.name)}</span>
                        <div>
                          <strong>{shipment.assignedAgent.name}</strong>
                          <span>
                            {shipment.assignedAgent.vehicle || 'Delivery agent'} ·{' '}
                            {shipment.assignedAgent.city}
                          </span>
                        </div>
                      </div>
                      <div className="agent-contact">
                        <Phone size={15} />
                        <span>{shipment.assignedAgent.phone}</span>
                      </div>
                    </>
                  ) : (
                    <div className="empty-inline">
                      <UserRound size={22} />
                      <span>An agent will be assigned before dispatch.</span>
                    </div>
                  )}
                </section>

                <section className="track-side-card">
                  <div className="card-head compact-head">
                    <div>
                      <span className="micro-label">What's inside</span>
                      <h3>Parcel details</h3>
                    </div>
                    <Package size={20} />
                  </div>
                  <div className="parcel-facts">
                    <div>
                      <span>Parcel type</span>
                      <strong>{shipment.parcel.type}</strong>
                    </div>
                    <div>
                      <span>Weight</span>
                      <strong>{shipment.parcel.weight} kg</strong>
                    </div>
                    <div>
                      <span>Contents</span>
                      <strong>{shipment.parcel.description || 'Not specified'}</strong>
                    </div>
                    <div>
                      <span>Destination</span>
                      <strong>
                        {shipment.receiver.address.city}, {shipment.receiver.address.pincode}
                      </strong>
                    </div>
                  </div>
                </section>

                <section className="track-side-card feedback-card">
                  <div className="card-head compact-head">
                    <div>
                      <span className="micro-label">Your experience</span>
                      <h3>Rate this delivery</h3>
                    </div>
                    <MessageSquareText size={20} />
                  </div>

                  {shipment.feedback?.rating ? (
                    <div className="feedback-submitted">
                      <RatingStars value={shipment.feedback.rating} readonly size={22} showValue />
                      {shipment.feedback.comment && (
                        <blockquote>“{shipment.feedback.comment}”</blockquote>
                      )}
                      <span>
                        Submitted {formatDate(shipment.feedback.createdAt)} · Thank you!
                      </span>
                    </div>
                  ) : shipment.status === 'Delivered' ? (
                    <form className="feedback-form" onSubmit={submitFeedback}>
                      <p>How did we do? Your feedback helps the delivery team improve.</p>
                      <RatingStars value={rating} onChange={setRating} size={27} />
                      <label className="field">
                        <span>Comment <small>(optional)</small></span>
                        <textarea
                          className="input textarea"
                          rows={3}
                          maxLength={500}
                          value={comment}
                          onChange={(event) => setComment(event.target.value)}
                          placeholder="Tell us about the packaging, timing or agent."
                        />
                      </label>
                      <button type="submit" className="btn btn-dark btn-block" disabled={submittingFeedback}>
                        {submittingFeedback ? 'Submitting…' : 'Submit feedback'}
                        {!submittingFeedback && <ArrowRight size={16} />}
                      </button>
                    </form>
                  ) : (
                    <div className="feedback-locked">
                      <LockKeyhole size={24} />
                      <strong>Feedback unlocks after delivery</strong>
                      <p>Once your parcel arrives, you can rate the experience here.</p>
                    </div>
                  )}
                </section>

                <div className="track-help-card">
                  <span className="help-icon">
                    <Phone size={18} />
                  </span>
                  <div>
                    <strong>Need help?</strong>
                    <p>Call +91 90000 12345</p>
                    <Link to="/book">
                      Book another parcel <ArrowRight size={13} />
                    </Link>
                  </div>
                </div>
              </aside>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
