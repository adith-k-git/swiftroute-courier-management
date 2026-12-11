import { STATUS_META } from '../lib/format.js';

export default function StatusBadge({ status, withDot = true, className = '' }) {
  const meta = STATUS_META[status] || { label: status, tone: 'blue' };
  return (
    <span className={`status-badge tone-${meta.tone} ${className}`}>
      {withDot && <span className="status-dot" />}
      {meta.label}
    </span>
  );
}
