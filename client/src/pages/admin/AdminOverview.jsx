import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  Clock3,
  Package,
  RefreshCw,
  Star,
  TrendingUp,
  Truck,
  Users,
} from 'lucide-react';
import DashboardLayout from '../../components/DashboardLayout.jsx';
import StatusBadge from '../../components/StatusBadge.jsx';
import RatingStars from '../../components/RatingStars.jsx';
import { getSocket } from '../../lib/socket.js';
import api, { getErrorMessage } from '../../lib/api.js';
import { initials, timeAgo } from '../../lib/format.js';

const STATUS_COLORS = {
  Booked: '#3b82f6',
  Dispatched: '#f59e0b',
  'Out for Delivery': '#8b5cf6',
  Delivered: '#16a34a',
};

export default function AdminOverview() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async (quiet = false) => {
    if (!quiet) setLoading(true);
    setError('');
    try {
      const response = await api.get('/dashboard/stats');
      setData(response.data);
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

  const refresh = () => {
    setRefreshing(true);
    load(true);
  };

  const totals = data?.totals;
  const statusCounts = data?.statusCounts || [];
  const totalShipments = statusCounts.reduce((sum, row) => sum + row.count, 0);
  const deliveredCount = statusCounts.find((row) => row.status === 'Delivered')?.count || 0;
  const completionRate = totalShipments ? Math.round((deliveredCount / totalShipments) * 100) : 0;
  const maxWeekly = Math.max(1, ...(data?.weekly || []).map((day) => day.count));

  let conicStops = '#e8ebe4 0% 100%';
  if (totalShipments) {
    let cursor = 0;
    conicStops = statusCounts
      .map(({ status, count }) => {
        const start = cursor;
        cursor += (count / totalShipments) * 100;
        return `${STATUS_COLORS[status] || '#94a3b8'} ${start}% ${cursor}%`;
      })
      .join(', ');
  }

  return (
    <DashboardLayout
      eyebrow="Operations"
      title="Good day, dispatcher."
      subtitle="Here's how the SwiftRoute network is moving right now."
      actions={
        <>
          <button
            type="button"
            className="btn btn-outline-dark btn-sm"
            onClick={refresh}
            disabled={refreshing}
          >
            <RefreshCw size={15} className={refreshing ? 'spin' : ''} />
            Refresh
          </button>
          <Link to="/admin/shipments" className="btn btn-dark btn-sm">
            Manage shipments <ArrowRight size={15} />
          </Link>
        </>
      }
    >
      {error && !data && (
        <div className="alert alert-error">
          {error}
          <button type="button" className="alert-action" onClick={() => load()}>
            Try again
          </button>
        </div>
      )}

      {loading && !data ? (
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
      ) : data ? (
        <>
          <div className="admin-stat-grid">
            <article className="admin-stat-card">
              <span className="admin-stat-icon tone-blue">
                <Package size={20} />
              </span>
              <div className="admin-stat-label">
                Total shipments <span className="stat-kicker">All time</span>
              </div>
              <strong>{totals.shipments}</strong>
              <span className="stat-foot">
                <TrendingUp size={14} /> Seeded network activity
              </span>
            </article>

            <article className="admin-stat-card">
              <span className="admin-stat-icon tone-amber">
                <Truck size={20} />
              </span>
              <div className="admin-stat-label">
                Active deliveries <span className="stat-kicker">In network</span>
              </div>
              <strong>{totals.activeDeliveries}</strong>
              <span className="stat-foot">
                <Users size={14} /> {totals.activeAgents} agents on duty
              </span>
            </article>

            <article className="admin-stat-card">
              <span className="admin-stat-icon tone-green">
                <CheckCircle2 size={20} />
              </span>
              <div className="admin-stat-label">
                Delivered today <span className="stat-kicker">Since midnight</span>
              </div>
              <strong>{totals.deliveredToday}</strong>
              <span className="stat-foot">
                <TrendingUp size={14} /> {completionRate}% lifetime completion
              </span>
            </article>

            <article className="admin-stat-card">
              <span className="admin-stat-icon tone-violet">
                <Star size={20} />
              </span>
              <div className="admin-stat-label">
                Customer rating <span className="stat-kicker">Post-delivery</span>
              </div>
              <strong>
                {totals.avgRating ?? '—'}
                {totals.avgRating ? <small>/5</small> : null}
              </strong>
              <span className="stat-foot">
                <RatingStars value={totals.avgRating || 0} readonly size={13} />
                {totals.feedbackCount} reviews
              </span>
            </article>
          </div>

          <div className="overview-grid">
            <section className="panel chart-panel">
              <div className="panel-head">
                <div>
                  <span className="micro-label">Last 7 days</span>
                  <h2>Booking volume</h2>
                </div>
                <span className="panel-chip">
                  <Clock3 size={13} /> Rolling week
                </span>
              </div>

              <div className="bar-chart">
                {data.weekly.map((day) => (
                  <div className="bar-chart-col" key={day.date}>
                    <span className="bar-value">{day.count}</span>
                    <div className="bar-track">
                      <span
                        className="bar-fill"
                        style={{
                          height: `${Math.max(5, (day.count / maxWeekly) * 100)}%`,
                          opacity: day.count ? 1 : 0.35,
                        }}
                      />
                    </div>
                    <span className="bar-label">{day.label}</span>
                  </div>
                ))}
              </div>

              <div className="chart-foot">
                <span>
                  <span className="legend-dot is-lime" /> Shipments booked
                </span>
                <span className="muted">Live from MongoDB</span>
              </div>
            </section>

            <section className="panel status-panel">
              <div className="panel-head">
                <div>
                  <span className="micro-label">Pipeline</span>
                  <h2>Status breakdown</h2>
                </div>
              </div>

              <div className="status-panel-body">
                <div
                  className="donut-chart"
                  style={{ background: `conic-gradient(${conicStops})` }}
                >
                  <div className="donut-center">
                    <strong>{totalShipments}</strong>
                    <span>total</span>
                  </div>
                </div>
                <div className="status-legend">
                  {statusCounts.map((row) => (
                    <div key={row.status}>
                      <span
                        className="legend-dot"
                        style={{ background: STATUS_COLORS[row.status] }}
                      />
                      <span>{row.status}</span>
                      <strong>{row.count}</strong>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          </div>

          <div className="overview-grid overview-grid-wide">
            <section className="panel table-panel">
              <div className="panel-head">
                <div>
                  <span className="micro-label">Latest activity</span>
                  <h2>Recent shipments</h2>
                </div>
                <Link to="/admin/shipments" className="text-link">
                  View all <ArrowRight size={14} />
                </Link>
              </div>

              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Shipment</th>
                      <th>Route</th>
                      <th>Status</th>
                      <th>Agent</th>
                      <th>Booked</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.recentShipments.map((shipment) => (
                      <tr key={shipment._id}>
                        <td>
                          <Link
                            className="table-tracking"
                            to={`/admin/shipments?shipment=${shipment._id}`}
                          >
                            {shipment.trackingId}
                          </Link>
                          <small>{shipment.service}</small>
                        </td>
                        <td>
                          <strong className="table-route">
                            {shipment.sender.address.city} → {shipment.receiver.address.city}
                          </strong>
                          <small>{shipment.receiver.name}</small>
                        </td>
                        <td>
                          <StatusBadge status={shipment.status} />
                        </td>
                        <td>
                          {shipment.assignedAgent ? (
                            <span className="table-agent">
                              <span className="avatar avatar-xs">
                                {initials(shipment.assignedAgent.name)}
                              </span>
                              {shipment.assignedAgent.name}
                            </span>
                          ) : (
                            <span className="unassigned">Unassigned</span>
                          )}
                        </td>
                        <td>
                          <span className="muted">{timeAgo(shipment.createdAt)}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <section className="panel top-agents-panel">
              <div className="panel-head">
                <div>
                  <span className="micro-label">Fleet</span>
                  <h2>Top agents</h2>
                </div>
                <Link to="/admin/agents" className="text-link">
                  Manage <ArrowRight size={14} />
                </Link>
              </div>

              <div className="top-agent-list">
                {data.topAgents.map((agent, index) => (
                  <div className="top-agent" key={agent.id}>
                    <span className="rank">#{index + 1}</span>
                    <span className="avatar">{initials(agent.name)}</span>
                    <div className="top-agent-copy">
                      <strong>{agent.name}</strong>
                      <small>
                        {agent.city} · {agent.vehicle || 'Rider'}
                      </small>
                    </div>
                    <div className="top-agent-stats">
                      <strong>{agent.delivered}</strong>
                      <small>delivered</small>
                    </div>
                    <div className="top-agent-rating">
                      <RatingStars value={agent.rating || 0} readonly size={12} />
                      <small>{agent.rating ? agent.rating.toFixed(1) : '—'}</small>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </>
      ) : null}
    </DashboardLayout>
  );
}
