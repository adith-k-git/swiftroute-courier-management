import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Clock3,
  MapPin,
  PackageCheck,
  Phone,
  RefreshCw,
  Route,
  Star,
  Truck,
} from 'lucide-react';
import DashboardLayout from '../../components/DashboardLayout.jsx';
import StatusBadge from '../../components/StatusBadge.jsx';
import ShipmentDetailModal from '../../components/ShipmentDetailModal.jsx';
import RatingStars from '../../components/RatingStars.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { getSocket } from '../../lib/socket.js';
import api, { getErrorMessage } from '../../lib/api.js';
import { formatDate, initials, timeAgo } from '../../lib/format.js';

export default function AgentDashboard() {
  const { user } = useAuth();
  const [shipments, setShipments] = useState([]);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback(async (quiet = false) => {
    if (!quiet) setLoading(true);
    try {
      const { data } = await api.get('/shipments', { params: { limit: 100 } });
      setShipments(data.shipments);
      setError('');
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    load();
    const socket = getSocket();
    let timer;
    const onUpdate = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => load(true), 400);
    };
    socket.on('shipment:update', onUpdate);
    return () => {
      socket.off('shipment:update', onUpdate);
      window.clearTimeout(timer);
    };
  }, [load]);

  const stats = useMemo(() => {
    const active = shipments.filter((shipment) => shipment.status !== 'Delivered');
    const outForDelivery = shipments.filter((shipment) => shipment.status === 'Out for Delivery');
    const delivered = shipments.filter((shipment) => shipment.status === 'Delivered');
    const rated = delivered.filter((shipment) => shipment.feedback?.rating);
    const avgRating = rated.length
      ? rated.reduce((sum, shipment) => sum + shipment.feedback.rating, 0) / rated.length
      : null;
    const today = new Date().toDateString();
    const deliveredToday = delivered.filter(
      (shipment) => shipment.deliveredAt && new Date(shipment.deliveredAt).toDateString() === today
    ).length;

    return { active, outForDelivery, delivered, avgRating, deliveredToday, feedbackCount: rated.length };
  }, [shipments]);

  const routeGroups = useMemo(() => {
    const groups = new Map();
    [...stats.active]
      .sort((a, b) => new Date(a.estimatedDelivery) - new Date(b.estimatedDelivery))
      .forEach((shipment) => {
        const city = shipment.receiver.address.city;
        if (!groups.has(city)) groups.set(city, []);
        groups.get(city).push(shipment);
      });
    return [...groups.entries()].sort((a, b) => b[1].length - a[1].length);
  }, [stats.active]);

  const firstName = user?.name?.split(' ')[0] || 'there';

  const refresh = () => {
    setRefreshing(true);
    load(true);
  };

  const handleUpdated = (updated) => {
    setSelected(updated);
    setShipments((current) =>
      current.map((shipment) => (shipment._id === updated._id ? updated : shipment))
    );
  };

  const activeCount = stats.active.length;

  return (
    <DashboardLayout
      eyebrow="Delivery workspace"
      title={`Good day, ${firstName}.`}
      subtitle={
        activeCount > 0
          ? `You have ${activeCount} active stop${activeCount === 1 ? '' : 's'} on your route. Let's keep things moving.`
          : 'Your route is clear. New assignments will appear here automatically.'
      }
      actions={
        <button type="button" className="btn btn-dark btn-sm" onClick={refresh} disabled={refreshing}>
          <RefreshCw size={15} className={refreshing ? 'spin' : ''} /> Refresh route
        </button>
      }
    >
      {error && (
        <div className="alert alert-error">
          {error}
          <button type="button" className="alert-action" onClick={() => load()}>
            Try again
          </button>
        </div>
      )}

      {loading ? (
        <div className="dashboard-skeleton">
          <div className="skeleton-row">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="skeleton skeleton-stat" />
            ))}
          </div>
          <div className="skeleton-grid">
            <div className="skeleton skeleton-block" />
            <div className="skeleton skeleton-side" />
          </div>
        </div>
      ) : (
        <>
          <div className="admin-stat-grid">
            <article className="admin-stat-card">
              <span className="admin-stat-icon tone-blue">
                <Route size={20} />
              </span>
              <div className="admin-stat-label">
                Active stops <span className="stat-kicker">Assigned to you</span>
              </div>
              <strong>{stats.active.length}</strong>
              <span className="stat-foot">
                <Truck size={14} /> Across {routeGroups.length} destination
                {routeGroups.length === 1 ? '' : 's'}
              </span>
            </article>

            <article className="admin-stat-card">
              <span className="admin-stat-icon tone-violet">
                <MapPin size={20} />
              </span>
              <div className="admin-stat-label">
                Out for delivery <span className="stat-kicker">On the road</span>
              </div>
              <strong>{stats.outForDelivery.length}</strong>
              <span className="stat-foot">
                <Clock3 size={14} /> Deliver before the ETA
              </span>
            </article>

            <article className="admin-stat-card">
              <span className="admin-stat-icon tone-green">
                <PackageCheck size={20} />
              </span>
              <div className="admin-stat-label">
                Delivered <span className="stat-kicker">All time</span>
              </div>
              <strong>{stats.delivered.length}</strong>
              <span className="stat-foot">
                <CheckCircle2 size={14} /> {stats.deliveredToday} completed today
              </span>
            </article>

            <article className="admin-stat-card">
              <span className="admin-stat-icon tone-amber">
                <Star size={20} />
              </span>
              <div className="admin-stat-label">
                Customer rating <span className="stat-kicker">Your deliveries</span>
              </div>
              <strong>
                {stats.avgRating ? stats.avgRating.toFixed(1) : '—'}
                {stats.avgRating ? <small>/5</small> : null}
              </strong>
              <span className="stat-foot">
                <RatingStars value={stats.avgRating || 0} readonly size={13} />
                {stats.feedbackCount} review{stats.feedbackCount === 1 ? '' : 's'}
              </span>
            </article>
          </div>

          <div className="agent-route-layout">
            <section className="panel route-panel">
              <div className="panel-head">
                <div>
                  <span className="micro-label">Grouped by destination</span>
                  <h2>Today's route plan</h2>
                </div>
                <span className="panel-chip">
                  <Route size={13} /> {activeCount} active
                </span>
              </div>

              {routeGroups.length === 0 ? (
                <div className="empty-state route-empty">
                  <span className="not-found-icon">
                    <CheckCircle2 size={30} />
                  </span>
                  <h3>Everything on your route is delivered</h3>
                  <p>New assignments from operations will show up here in real time.</p>
                </div>
              ) : (
                <div className="route-groups">
                  {routeGroups.map(([city, stops]) => (
                    <div className="route-group" key={city}>
                      <div className="route-group-head">
                        <span className="route-group-pin">
                          <MapPin size={15} />
                        </span>
                        <strong>{city}</strong>
                        <span>
                          {stops.length} stop{stops.length === 1 ? '' : 's'}
                        </span>
                        <span className="route-line-fill" />
                      </div>

                      <div className="route-stops">
                        {stops.map((shipment, index) => (
                          <article className="route-stop" key={shipment._id}>
                            <div className="route-stop-rail">
                              <span className="route-seq">{index + 1}</span>
                              {index < stops.length - 1 && <span className="route-rail-line" />}
                            </div>
                            <div className="route-stop-card">
                              <div className="route-stop-head">
                                <span className="table-tracking">{shipment.trackingId}</span>
                                <StatusBadge status={shipment.status} />
                              </div>
                              <h3>{shipment.receiver.name}</h3>
                              <p className="route-address">
                                <MapPin size={14} />
                                {shipment.receiver.address.line},{" "}
                                {shipment.receiver.address.city} —{' '}
                                {shipment.receiver.address.pincode}
                              </p>
                              <div className="route-contact">
                                <span>
                                  <Phone size={14} /> {shipment.receiver.phone}
                                </span>
                                <span>
                                  <Truck size={14} /> {shipment.service}
                                </span>
                                <span>
                                  <Clock3 size={14} /> ETA {formatDate(shipment.estimatedDelivery)}
                                </span>
                              </div>
                              <div className="route-stop-foot">
                                <span className="route-parcel">
                                  {shipment.parcel.type} · {shipment.parcel.weight} kg
                                </span>
                                <button
                                  type="button"
                                  className="btn btn-dark btn-sm"
                                  onClick={() => setSelected(shipment)}
                                >
                                  Update delivery
                                  <ArrowRight size={15} />
                                </button>
                              </div>
                            </div>
                          </article>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <aside className="agent-side">
              <section className="panel agent-tip-panel">
                <div className="panel-head">
                  <div>
                    <span className="micro-label">Before you go</span>
                    <h3>Quick checklist</h3>
                  </div>
                </div>
                <ul className="agent-checklist">
                  <li>
                    <CheckCircle2 size={16} /> Confirm the recipient's name before handover.
                  </li>
                  <li>
                    <CheckCircle2 size={16} /> Update status at the doorstep, not later.
                  </li>
                  <li>
                    <CheckCircle2 size={16} /> Fragile parcels stay upright in the vehicle.
                  </li>
                  <li>
                    <CheckCircle2 size={16} /> Ask the customer to rate the delivery.
                  </li>
                </ul>
              </section>

              <section className="panel recent-deliveries">
                <div className="panel-head">
                  <div>
                    <span className="micro-label">Completed</span>
                    <h3>Recent deliveries</h3>
                  </div>
                  <span className="panel-chip">{stats.delivered.length}</span>
                </div>

                {stats.delivered.length === 0 ? (
                  <p className="muted small-copy">No completed deliveries yet.</p>
                ) : (
                  <div className="recent-delivery-list">
                    {stats.delivered.slice(0, 5).map((shipment) => (
                      <div className="recent-delivery" key={shipment._id}>
                        <span className="recent-delivery-icon">
                          <CheckCircle2 size={15} />
                        </span>
                        <div>
                          <strong>{shipment.receiver.name}</strong>
                          <small>
                            {shipment.trackingId} · {timeAgo(shipment.deliveredAt)}
                          </small>
                        </div>
                        {shipment.feedback?.rating ? (
                          <span className="delivery-rating">
                            <Star size={12} fill="currentColor" /> {shipment.feedback.rating}
                          </span>
                        ) : (
                          <span className="delivery-rating muted">
                            {initials(shipment.receiver.name)}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </aside>
          </div>
        </>
      )}

      {selected && (
        <ShipmentDetailModal
          shipment={selected}
          agents={[]}
          mode="agent"
          onClose={() => setSelected(null)}
          onUpdated={handleUpdated}
        />
      )}
    </DashboardLayout>
  );
}
