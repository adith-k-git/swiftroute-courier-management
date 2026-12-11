import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  MapPin,
  Phone,
  Plus,
  RefreshCw,
  ShieldCheck,
  Star,
  Truck,
  UserCheck,
  UserPlus,
  UserX,
  Users,
} from 'lucide-react';
import DashboardLayout from '../../components/DashboardLayout.jsx';
import Modal from '../../components/Modal.jsx';
import RatingStars from '../../components/RatingStars.jsx';
import api, { getErrorMessage } from '../../lib/api.js';
import { initials, formatDate } from '../../lib/format.js';
import { useToast } from '../../context/ToastContext.jsx';

const EMPTY_AGENT = {
  name: '',
  email: '',
  password: '',
  phone: '',
  city: '',
  vehicle: 'Bike',
};

export default function AdminAgents() {
  const [agents, setAgents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_AGENT);
  const [creating, setCreating] = useState(false);
  const [formError, setFormError] = useState('');
  const [togglingId, setTogglingId] = useState(null);
  const { success, error: toastError } = useToast();

  const load = useCallback(async (quiet = false) => {
    if (!quiet) setLoading(true);
    try {
      const { data } = await api.get('/agents');
      setAgents(data.agents);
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
  }, [load]);

  const summary = useMemo(() => {
    const active = agents.filter((agent) => agent.active).length;
    const deliveries = agents.reduce((sum, agent) => sum + agent.stats.delivered, 0);
    const rated = agents.filter((agent) => agent.stats.avgRating);
    const avg =
      rated.length > 0
        ? rated.reduce((sum, agent) => sum + agent.stats.avgRating, 0) / rated.length
        : null;
    return { active, deliveries, avg };
  }, [agents]);

  const refresh = () => {
    setRefreshing(true);
    load(true);
  };

  const updateField = (field, value) => setForm((current) => ({ ...current, [field]: value }));

  const createAgent = async (event) => {
    event.preventDefault();
    setFormError('');
    setCreating(true);
    try {
      const { data } = await api.post('/agents', form);
      setAgents((current) => [...current, data.agent]);
      success(data.message);
      setModalOpen(false);
      setForm(EMPTY_AGENT);
    } catch (err) {
      setFormError(getErrorMessage(err));
    } finally {
      setCreating(false);
    }
  };

  const toggleActive = async (agent) => {
    setTogglingId(agent._id);
    try {
      const { data } = await api.put(`/agents/${agent._id}`, { active: !agent.active });
      setAgents((current) =>
        current.map((row) =>
          row._id === agent._id
            ? { ...row, active: data.agent.active, ...data.agent, stats: row.stats }
            : row
        )
      );
      success(`${agent.name} is now ${data.agent.active ? 'active' : 'inactive'}.`);
    } catch (err) {
      toastError(getErrorMessage(err));
    } finally {
      setTogglingId(null);
    }
  };

  return (
    <DashboardLayout
      eyebrow="Fleet"
      title="Delivery agents"
      subtitle="Keep the network staffed and see how each rider is performing."
      actions={
        <>
          <button type="button" className="btn btn-outline-dark btn-sm" onClick={refresh} disabled={refreshing}>
            <RefreshCw size={15} className={refreshing ? 'spin' : ''} /> Refresh
          </button>
          <button
            type="button"
            className="btn btn-lime btn-sm"
            onClick={() => {
              setModalOpen(true);
              setFormError('');
            }}
          >
            <Plus size={16} /> Add agent
          </button>
        </>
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

      <div className="fleet-summary">
        <div>
          <span className="fleet-summary-icon">
            <Users size={19} />
          </span>
          <span>
            <small>Total agents</small>
            <strong>{agents.length}</strong>
          </span>
        </div>
        <div>
          <span className="fleet-summary-icon">
            <UserCheck size={19} />
          </span>
          <span>
            <small>On duty</small>
            <strong>{summary.active}</strong>
          </span>
        </div>
        <div>
          <span className="fleet-summary-icon">
            <Truck size={19} />
          </span>
          <span>
            <small>Deliveries completed</small>
            <strong>{summary.deliveries}</strong>
          </span>
        </div>
        <div>
          <span className="fleet-summary-icon">
            <Star size={19} />
          </span>
          <span>
            <small>Fleet rating</small>
            <strong>{summary.avg ? summary.avg.toFixed(1) : '—'}<em>/5</em></strong>
          </span>
        </div>
      </div>

      <div className="agents-callout">
        <ShieldCheck size={19} />
        <div>
          <strong>Agents sign in with the email and password you set here.</strong>
          <p>
            They only see shipments assigned to them and can advance the status on their
            own route. New agents are active immediately.
          </p>
        </div>
      </div>

      {loading ? (
        <div className="agent-grid">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="skeleton skeleton-agent" />
          ))}
        </div>
      ) : (
        <div className="agent-grid">
          {agents.map((agent) => (
            <article className={`agent-card ${agent.active ? '' : 'is-inactive'}`} key={agent._id}>
              <div className="agent-card-head">
                <span className="avatar avatar-lg">{initials(agent.name)}</span>
                <div className="agent-card-title">
                  <h3>{agent.name}</h3>
                  <p>{agent.email}</p>
                </div>
                <span className={`availability ${agent.active ? 'is-online' : ''}`}>
                  <span /> {agent.active ? 'Active' : 'Inactive'}
                </span>
              </div>

              <div className="agent-card-meta">
                <span>
                  <MapPin size={14} /> {agent.city}
                </span>
                <span>
                  <Truck size={14} /> {agent.vehicle}
                </span>
                <span>
                  <Phone size={14} /> {agent.phone}
                </span>
              </div>

              <div className="agent-card-stats">
                <div>
                  <strong>{agent.stats.active}</strong>
                  <span>Active</span>
                </div>
                <div>
                  <strong>{agent.stats.delivered}</strong>
                  <span>Delivered</span>
                </div>
                <div>
                  <strong>{agent.stats.totalAssigned}</strong>
                  <span>Total</span>
                </div>
                <div>
                  <strong>{agent.stats.avgRating ? agent.stats.avgRating.toFixed(1) : '—'}</strong>
                  <span>Rating</span>
                </div>
              </div>

              <div className="agent-card-foot">
                <span className="agent-joined">
                  <CheckCircle2 size={14} /> Joined {formatDate(agent.createdAt, { year: undefined })}
                </span>
                <button
                  type="button"
                  className={`toggle-btn ${agent.active ? 'is-on' : ''}`}
                  onClick={() => toggleActive(agent)}
                  disabled={togglingId === agent._id}
                  aria-label={agent.active ? `Deactivate ${agent.name}` : `Activate ${agent.name}`}
                >
                  {agent.active ? <UserX size={14} /> : <UserCheck size={14} />}
                  {togglingId === agent._id
                    ? 'Saving…'
                    : agent.active
                      ? 'Set inactive'
                      : 'Set active'}
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      <div className="agent-list-footnote">
        <RatingStars value={summary.avg || 0} readonly size={14} />
        <span>
          Ratings come from customers after delivery. Assigning more shipments gives agents
          more chances to be rated.
        </span>
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        subtitle="Fleet management"
        title="Add a delivery agent"
      >
        <form className="agent-create-form" onSubmit={createAgent}>
          {formError && <div className="alert alert-error">{formError}</div>}
          <div className="form-grid">
            <label className="field field-span-2">
              <span>Full name</span>
              <div className="input-icon">
                <UserPlus size={16} />
                <input
                  className="input"
                  value={form.name}
                  onChange={(event) => updateField('name', event.target.value)}
                  placeholder="e.g. Aditi Nair"
                  required
                  minLength={3}
                />
              </div>
            </label>
            <label className="field">
              <span>Email address</span>
              <input
                className="input"
                type="email"
                value={form.email}
                onChange={(event) => updateField('email', event.target.value)}
                placeholder="agent@swiftroute.in"
                required
              />
            </label>
            <label className="field">
              <span>Temporary password</span>
              <input
                className="input"
                type="text"
                value={form.password}
                onChange={(event) => updateField('password', event.target.value)}
                placeholder="At least 6 characters"
                required
                minLength={6}
              />
            </label>
            <label className="field">
              <span>Mobile number</span>
              <input
                className="input"
                value={form.phone}
                onChange={(event) =>
                  updateField('phone', event.target.value.replace(/\D/g, '').slice(0, 10))
                }
                placeholder="10-digit mobile"
                required
                pattern="[6-9][0-9]{9}"
                title="Enter a valid 10-digit Indian mobile number"
              />
            </label>
            <label className="field">
              <span>Base city</span>
              <input
                className="input"
                value={form.city}
                onChange={(event) => updateField('city', event.target.value)}
                placeholder="e.g. Pune"
                required
                minLength={2}
              />
            </label>
            <label className="field">
              <span>Vehicle</span>
              <select
                className="input"
                value={form.vehicle}
                onChange={(event) => updateField('vehicle', event.target.value)}
              >
                <option>Bike</option>
                <option>EV Scooter</option>
                <option>Delivery Van</option>
                <option>Cycle</option>
              </select>
            </label>
          </div>

          <div className="modal-actions">
            <button type="button" className="btn btn-outline-dark" onClick={() => setModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-lime" disabled={creating}>
              {creating ? 'Adding agent…' : 'Add agent'}
              {!creating && <Plus size={16} />}
            </button>
          </div>
        </form>
      </Modal>
    </DashboardLayout>
  );
}
