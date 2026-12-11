import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  CircleUserRound,
  MapPin,
  Package,
  Sparkles,
  Truck,
  UserRoundCheck,
} from 'lucide-react';
import Modal from './Modal.jsx';
import StatusBadge from './StatusBadge.jsx';
import ShipmentTimeline from './ShipmentTimeline.jsx';
import TrackingProgress from './TrackingProgress.jsx';
import RatingStars from './RatingStars.jsx';
import api, { getErrorMessage } from '../lib/api.js';
import {
  NEXT_STATUS,
  currency,
  formatDate,
  formatDateTime,
  initials,
} from '../lib/format.js';
import { useToast } from '../context/ToastContext.jsx';

export default function ShipmentDetailModal({
  shipment,
  agents = [],
  mode = 'admin',
  onClose,
  onUpdated,
}) {
  const [detail, setDetail] = useState(shipment);
  const [loading, setLoading] = useState(false);
  const [agentId, setAgentId] = useState(shipment?.assignedAgent?._id || '');
  const [location, setLocation] = useState('');
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);
  const { success, error } = useToast();

  useEffect(() => {
    let cancelled = false;
    if (!shipment?._id) return undefined;
    setLoading(true);
    api
      .get(`/shipments/${shipment._id}`)
      .then(({ data }) => {
        if (cancelled) return;
        setDetail(data.shipment);
        setAgentId(data.shipment.assignedAgent?._id || '');
      })
      .catch((err) => {
        if (!cancelled) error(getErrorMessage(err));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shipment?._id]);

  const nextStatus = NEXT_STATUS[detail?.status] || null;
  const activeAgents = useMemo(
    () => agents.filter((agent) => agent.active || agent._id === detail?.assignedAgent?._id),
    [agents, detail?.assignedAgent?._id]
  );

  const refresh = (updated) => {
    setDetail(updated);
    onUpdated?.(updated);
  };

  const assignAgent = async () => {
    if (!agentId) return error('Choose a delivery agent first.');
    setSaving(true);
    try {
      const { data } = await api.put(`/shipments/${detail._id}/assign`, { agentId });
      refresh(data.shipment);
      success(data.message);
    } catch (err) {
      error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const advanceStatus = async () => {
    if (!nextStatus) return;
    setSaving(true);
    try {
      const { data } = await api.put(`/shipments/${detail._id}/status`, {
        status: nextStatus,
        location,
        note,
      });
      refresh(data.shipment);
      setLocation('');
      setNote('');
      success(data.message);
    } catch (err) {
      error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const routeCity =
    nextStatus === 'Dispatched' ? detail?.sender?.address?.city : detail?.receiver?.address?.city;

  return (
    <Modal
      onClose={onClose}
      size="xl"
      subtitle="Shipment control"
      title={
        <span className="modal-title-tracking">
          {detail?.trackingId}
          <StatusBadge status={detail?.status} />
        </span>
      }
    >
      {loading && !detail?.sender ? (
        <div className="inline-loader">
          <span className="spinner" /> Loading shipment…
        </div>
      ) : (
        <div className="shipment-modal">
          <div className="shipment-modal-main">
            <div className="shipment-route-hero">
              <div className="route-city">
                <span className="route-city-label">From</span>
                <strong>{detail?.sender?.address?.city}</strong>
                <small>{detail?.sender?.name}</small>
              </div>
              <div className="route-line">
                <span />
                <Truck size={19} />
                <span />
              </div>
              <div className="route-city align-right">
                <span className="route-city-label">To</span>
                <strong>{detail?.receiver?.address?.city}</strong>
                <small>{detail?.receiver?.name}</small>
              </div>
            </div>

            <TrackingProgress status={detail?.status} />

            <div className="detail-info-grid">
              <section className="detail-block">
                <h3>Sender</h3>
                <p className="detail-name">{detail?.sender?.name}</p>
                <p>{detail?.sender?.phone}</p>
                <p className="muted">
                  {detail?.sender?.address?.line}, {detail?.sender?.address?.city},{' '}
                  {detail?.sender?.address?.state} — {detail?.sender?.address?.pincode}
                </p>
              </section>
              <section className="detail-block">
                <h3>Recipient</h3>
                <p className="detail-name">{detail?.receiver?.name}</p>
                <p>{detail?.receiver?.phone}</p>
                <p className="muted">
                  {detail?.receiver?.address?.line}, {detail?.receiver?.address?.city},{' '}
                  {detail?.receiver?.address?.state} — {detail?.receiver?.address?.pincode}
                </p>
              </section>
            </div>

            <section className="detail-block">
              <h3>Shipment facts</h3>
              <div className="facts-grid">
                <div>
                  <span>Service</span>
                  <strong>{detail?.service}</strong>
                </div>
                <div>
                  <span>Parcel</span>
                  <strong>
                    {detail?.parcel?.type} · {detail?.parcel?.weight} kg
                  </strong>
                </div>
                <div>
                  <span>Charges</span>
                  <strong>{currency(detail?.charges)}</strong>
                </div>
                <div>
                  <span>Booked</span>
                  <strong>{formatDate(detail?.createdAt)}</strong>
                </div>
                <div>
                  <span>Estimated delivery</span>
                  <strong>{formatDate(detail?.estimatedDelivery)}</strong>
                </div>
                <div>
                  <span>Delivered</span>
                  <strong>{detail?.deliveredAt ? formatDateTime(detail.deliveredAt) : '—'}</strong>
                </div>
              </div>
              {detail?.parcel?.description && (
                <p className="parcel-description">
                  <Package size={15} /> {detail.parcel.description}
                </p>
              )}
            </section>

            <section className="detail-block">
              <h3>Tracking activity</h3>
              <ShipmentTimeline history={detail?.statusHistory} compact />
            </section>
          </div>

          <aside className="shipment-modal-side">
            {mode === 'admin' && (
              <section className="side-card">
                <div className="side-card-head">
                  <span className="side-icon">
                    <UserRoundCheck size={18} />
                  </span>
                  <div>
                    <h3>Delivery agent</h3>
                    <p>Assign this shipment to a rider.</p>
                  </div>
                </div>

                {detail?.assignedAgent?.name ? (
                  <div className="assigned-agent">
                    <span className="avatar avatar-sm">{initials(detail.assignedAgent.name)}</span>
                    <div>
                      <strong>{detail.assignedAgent.name}</strong>
                      <small>
                        {detail.assignedAgent.vehicle || 'Rider'} · {detail.assignedAgent.city}
                      </small>
                    </div>
                  </div>
                ) : (
                  <div className="empty-inline">
                    <CircleUserRound size={22} />
                    <span>No agent assigned yet</span>
                  </div>
                )}

                {detail?.status !== 'Delivered' && (
                  <div className="stack-sm">
                    <select
                      className="input"
                      value={agentId}
                      onChange={(event) => setAgentId(event.target.value)}
                    >
                      <option value="">Choose an agent</option>
                      {activeAgents.map((agent) => (
                        <option key={agent._id} value={agent._id}>
                          {agent.name} — {agent.city}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      className="btn btn-dark btn-block btn-sm"
                      onClick={assignAgent}
                      disabled={saving || !agentId}
                    >
                      {detail?.assignedAgent ? 'Reassign agent' : 'Assign agent'}
                    </button>
                  </div>
                )}
              </section>
            )}

            {mode === 'agent' && detail?.assignedAgent?.name && (
              <section className="side-card">
                <div className="side-card-head">
                  <span className="side-icon">
                    <CircleUserRound size={18} />
                  </span>
                  <div>
                    <h3>Assigned to</h3>
                    <p>{detail.assignedAgent.name}</p>
                  </div>
                </div>
                <div className="assigned-agent">
                  <span className="avatar avatar-sm">{initials(detail.assignedAgent.name)}</span>
                  <div>
                    <strong>{detail.assignedAgent.name}</strong>
                    <small>
                      {detail.assignedAgent.vehicle || 'Rider'} · {detail.assignedAgent.city}
                    </small>
                  </div>
                </div>
              </section>
            )}

            <section className="side-card side-card-next">
              <div className="side-card-head">
                <span className="side-icon">
                  <Sparkles size={18} />
                </span>
                <div>
                  <h3>Next step</h3>
                  <p>Move the shipment forward.</p>
                </div>
              </div>

              {nextStatus ? (
                <>
                  <div className="next-status-row">
                    <StatusBadge status={detail?.status} />
                    <ChevronRight size={16} />
                    <StatusBadge status={nextStatus} />
                  </div>
                  {detail?.status === 'Booked' && !detail?.assignedAgent && (
                    <div className="callout callout-warn">
                      Assign a delivery agent before marking this shipment dispatched.
                    </div>
                  )}
                  <label className="field">
                    <span>Location (optional)</span>
                    <div className="input-icon">
                      <MapPin size={15} />
                      <input
                        className="input"
                        value={location}
                        onChange={(event) => setLocation(event.target.value)}
                        placeholder={routeCity || 'Current hub'}
                      />
                    </div>
                  </label>
                  <label className="field">
                    <span>Note (optional)</span>
                    <textarea
                      className="input textarea"
                      rows={2}
                      value={note}
                      onChange={(event) => setNote(event.target.value)}
                      placeholder="Add a short update for the customer"
                    />
                  </label>
                  <button
                    type="button"
                    className="btn btn-lime btn-block"
                    onClick={advanceStatus}
                    disabled={
                      saving ||
                      (detail?.status === 'Booked' && !detail?.assignedAgent)
                    }
                  >
                    <ArrowRight size={16} />
                    {saving ? 'Updating…' : `Mark as ${nextStatus}`}
                  </button>
                </>
              ) : (
                <div className="delivered-note">
                  <CheckCircle2 size={26} />
                  <div>
                    <strong>Delivered successfully</strong>
                    <p>{formatDateTime(detail?.deliveredAt)}</p>
                  </div>
                </div>
              )}
            </section>

            {detail?.feedback?.rating ? (
              <section className="side-card">
                <div className="side-card-head">
                  <span className="side-icon">
                    <CheckCircle2 size={18} />
                  </span>
                  <div>
                    <h3>Customer feedback</h3>
                    <p>Rated after delivery.</p>
                  </div>
                </div>
                <RatingStars value={detail.feedback.rating} readonly size={17} showValue />
                {detail.feedback.comment && <p className="feedback-quote">“{detail.feedback.comment}”</p>}
              </section>
            ) : null}
          </aside>
        </div>
      )}
    </Modal>
  );
}
