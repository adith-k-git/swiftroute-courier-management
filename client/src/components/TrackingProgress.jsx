import { Check, Home, MapPin, Package, Truck } from 'lucide-react';
import { STATUS_FLOW } from '../lib/format.js';

const ICONS = {
  Booked: Package,
  Dispatched: Truck,
  'Out for Delivery': MapPin,
  Delivered: Home,
};

export default function TrackingProgress({ status }) {
  const currentIndex = Math.max(0, STATUS_FLOW.indexOf(status));
  const percent = (currentIndex / (STATUS_FLOW.length - 1)) * 100;

  return (
    <div className="tracking-progress">
      <div className="progress-rail" aria-hidden="true">
        <span className="progress-fill" style={{ width: `${percent}%` }} />
      </div>
      <div className="progress-steps">
        {STATUS_FLOW.map((step, index) => {
          const Icon = ICONS[step] || Package;
          const complete = index < currentIndex;
          const current = index === currentIndex;
          return (
            <div
              key={step}
              className={`progress-step ${complete ? 'is-complete' : ''} ${current ? 'is-current' : ''}`}
            >
              <span className="progress-dot">
                {complete ? <Check size={16} strokeWidth={3} /> : <Icon size={16} />}
              </span>
              <span className="progress-label">{step}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
