import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  ChevronRight,
  Download,
  PackageSearch,
  RefreshCw,
  Search,
  X,
} from 'lucide-react';
import DashboardLayout from '../../components/DashboardLayout.jsx';
import StatusBadge from '../../components/StatusBadge.jsx';
import ShipmentDetailModal from '../../components/ShipmentDetailModal.jsx';
import { STATUS_FLOW, currency, formatDate, initials, timeAgo } from '../../lib/format.js';
import api, { getErrorMessage } from '../../lib/api.js';
import { getSocket } from '../../lib/socket.js';
import { useToast } from '../../context/ToastContext.jsx';

const FILTERS = ['All', ...STATUS_FLOW];

function csvCell(value) {
  return `"${String(value ?? '').replaceAll('"', '""')}"`;
}

export default function AdminShipments() {
  const [shipments, setShipments] = useState([]);
  const [agents, setAgents] = useState([]);
  const [selected, setSelected] = useState(null);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('All');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [total, setTotal] = useState(0);
  const [searchParams, setSearchParams] = useSearchParams();
  const { success, error: toastError } = useToast();
  const focusId = searchParams.get('shipment');

  const load = useCallback(
    async (quiet = false) => {
      if (!quiet) setLoading(true);
      try {
        const params = { limit: 100 };
        if (search.trim()) params.search = search.trim();
        if (status !== 'All') params.status = status;
        const { data } = await api.get('/shipments', { params });
        setShipments(data.shipments);
        setTotal(data.total);
        setError('');
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [search, status]
  );

  useEffect(() => {
    const timer = window.setTimeout(() => load(), search ? 300 : 0);
    return () => window.clearTimeout(timer);
  }, [load, search]);

  useEffect(() => {
    api
      .get('/agents')
      .then(({ data }) => setAgents(data.agents))
      .catch((err) => toastError(getErrorMessage(err)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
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

  useEffect(() => {
    if (!focusId) return;
    api
      .get(`/shipments/${focusId}`)
      .then(({ data }) => setSelected(data.shipment))
      .catch((err) => toastError(getErrorMessage(err)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focusId]);

  const refresh = () => {
    setRefreshing(true);
    load(true);
  };

  const handleUpdated = (updated) => {
    setSelected(updated);
    load(true);
  };

  const closeModal = () => {
    setSelected(null);
    if (focusId) setSearchParams({}, { replace: true });
  };

  const exportCsv = () => {
    if (!shipments.length) return;
    const headers = [
      'Tracking ID',
      'Status',
      'Service',
      'Sender',
      'Pickup city',
      'Receiver',
      'Destination city',
      'Agent',
      'Charges',
      'Booked on',
    ];
    const rows = shipments.map((shipment) => [
      shipment.trackingId,
      shipment.status,
      shipment.service,
      shipment.sender.name,
      shipment.sender.address.city,
      shipment.receiver.name,
      shipment.receiver.address.city,
      shipment.assignedAgent?.name || 'Unassigned',
      shipment.charges,
      formatDate(shipment.createdAt),
    ]);
    const csv = [headers, ...rows].map((row) => row.map(csvCell).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `swiftroute-shipments-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    success(`Exported ${shipments.length} shipments.`);
  };

  return (
    <DashboardLayout
      eyebrow="Operations"
      title="Shipments"
      subtitle="Search, assign and move every parcel through the network."
      actions={
        <>
          <button type="button" className="btn btn-outline-dark btn-sm" onClick={exportCsv}>
            <Download size={15} /> Export CSV
          </button>
          <button type="button" className="btn btn-dark btn-sm" onClick={refresh} disabled={refreshing}>
            <RefreshCw size={15} className={refreshing ? 'spin' : ''} /> Refresh
          </button>
        </>
      }
    >
      <div className="panel shipments-panel">
        <div className="shipments-toolbar">
          <div className="search-box">
            <Search size={17} />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search tracking ID, customer, phone or city…"
              aria-label="Search shipments"
            />
            {search && (
              <button type="button" onClick={() => setSearch('')} aria-label="Clear search">
                <X size={15} />
              </button>
            )}
          </div>
          <span className="toolbar-count">
            <strong>{total}</strong> result{total === 1 ? '' : 's'}
          </span>
        </div>

        <div className="filter-pills">
          {FILTERS.map((filter) => (
            <button
              key={filter}
              type="button"
              className={`filter-pill ${status === filter ? 'is-active' : ''}`}
              onClick={() => setStatus(filter)}
            >
              {filter}
            </button>
          ))}
        </div>

        {error && (
          <div className="alert alert-error">
            {error}
            <button type="button" className="alert-action" onClick={() => load()}>
              Try again
            </button>
          </div>
        )}

        {loading ? (
          <div className="table-loading">
            <span className="spinner" /> Loading shipments…
          </div>
        ) : shipments.length === 0 ? (
          <div className="empty-state">
            <span className="not-found-icon">
              <PackageSearch size={30} />
            </span>
            <h3>No shipments match this view</h3>
            <p>Try a different status or search term.</p>
            <button
              type="button"
              className="btn btn-outline-dark btn-sm"
              onClick={() => {
                setSearch('');
                setStatus('All');
              }}
            >
              Clear filters
            </button>
          </div>
        ) : (
          <div className="table-wrap">
            <table className="data-table shipments-table">
              <thead>
                <tr>
                  <th>Shipment</th>
                  <th>Route</th>
                  <th>Service</th>
                  <th>Status</th>
                  <th>Delivery agent</th>
                  <th>Booked</th>
                  <th aria-label="Actions" />
                </tr>
              </thead>
              <tbody>
                {shipments.map((shipment) => (
                  <tr
                    key={shipment._id}
                    className="clickable-row"
                    onClick={() => setSelected(shipment)}
                    tabIndex={0}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter' || event.key === ' ') setSelected(shipment);
                    }}
                  >
                    <td>
                      <span className="table-tracking">{shipment.trackingId}</span>
                      <small>{shipment.parcel.weight} kg · {shipment.parcel.type}</small>
                    </td>
                    <td>
                      <strong className="table-route">
                        {shipment.sender.address.city} → {shipment.receiver.address.city}
                      </strong>
                      <small>{shipment.receiver.name}</small>
                    </td>
                    <td>
                      <span className="service-tag">{shipment.service}</span>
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
                          <span>
                            {shipment.assignedAgent.name}
                            <small>{shipment.assignedAgent.city}</small>
                          </span>
                        </span>
                      ) : (
                        <span className="unassigned">Unassigned</span>
                      )}
                    </td>
                    <td>
                      <span className="table-date">{formatDate(shipment.createdAt)}</span>
                      <small>{timeAgo(shipment.createdAt)}</small>
                    </td>
                    <td>
                      <button
                        type="button"
                        className="table-action"
                        onClick={(event) => {
                          event.stopPropagation();
                          setSelected(shipment);
                        }}
                        aria-label={`Manage ${shipment.trackingId}`}
                      >
                        <ChevronRight size={18} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selected && (
        <ShipmentDetailModal
          shipment={selected}
          agents={agents}
          mode="admin"
          onClose={closeModal}
          onUpdated={handleUpdated}
        />
      )}
    </DashboardLayout>
  );
}
