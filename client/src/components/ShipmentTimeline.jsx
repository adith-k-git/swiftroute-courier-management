import { STATUS_META, STATUS_FLOW } from '../lib/format.js';

export default function ShipmentTimeline({ history = [], compact = false }) {
  const entries = [...history].sort((a, b) => new Date(b.at) - new Date(a.at));
  if (!entries.length) {
    return <p className="muted">No tracking events yet.</p>;
  }

  return (
    <ol className={`timeline ${compact ? 'timeline-compact' : ''}`}>
      {entries.map((entry, index) => {
        const meta = STATUS_META[entry.status] || { tone: 'blue' };
        return (
          <li key={`${entry.status}-${entry.at}-${index}`} className={index === 0 ? 'is-latest' : ''}>
            <span className={`timeline-dot tone-${meta.tone}`} />
            <div className="timeline-copy">
              <div className="timeline-head">
                <strong>{entry.status}</strong>
                <time>
                  {new Date(entry.at).toLocaleString('en-IN', {
                    day: 'numeric',
                    month: 'short',
                    hour: 'numeric',
                    minute: '2-digit',
                  })}
                </time>
              </div>
              {entry.note && <p>{entry.note}</p>}
              <div className="timeline-meta">
                {entry.location && <span>{entry.location}</span>}
                {entry.updatedBy && <span>by {entry.updatedBy}</span>}
              </div>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

export { STATUS_FLOW };
