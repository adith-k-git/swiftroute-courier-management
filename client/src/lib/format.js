export const STATUS_FLOW = ['Booked', 'Dispatched', 'Out for Delivery', 'Delivered'];

export const NEXT_STATUS = {
  Booked: 'Dispatched',
  Dispatched: 'Out for Delivery',
  'Out for Delivery': 'Delivered',
  Delivered: null,
};

export const STATUS_META = {
  Booked: { label: 'Booked', tone: 'blue', help: 'Booking confirmed at the origin hub' },
  Dispatched: { label: 'Dispatched', tone: 'amber', help: 'On the way through our network' },
  'Out for Delivery': { label: 'Out for Delivery', tone: 'violet', help: 'With the delivery agent' },
  Delivered: { label: 'Delivered', tone: 'green', help: 'Handed over to the recipient' },
};

export const SERVICES = {
  Standard: {
    label: 'Standard',
    base: 49,
    perKg: 15,
    days: 5,
    blurb: 'Reliable and economical',
    eta: '4–5 business days',
  },
  Express: {
    label: 'Express',
    base: 99,
    perKg: 25,
    days: 2,
    blurb: 'Priority handling',
    eta: '2 business days',
  },
  'Same Day': {
    label: 'Same Day',
    base: 199,
    perKg: 40,
    days: 0,
    blurb: 'Delivered today',
    eta: 'Today by 9 PM',
  },
};

export const PARCEL_TYPES = ['Document', 'Parcel', 'Fragile', 'Electronics', 'Other'];

const inr = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

export function currency(value) {
  return inr.format(Number(value) || 0);
}

export function calculateCharges(service, weight) {
  const rate = SERVICES[service] || SERVICES.Standard;
  const billable = Math.max(1, Math.ceil(Number(weight) || 0));
  return Math.round(rate.base + rate.perKg * billable);
}

export function calculateEta(service, from = new Date()) {
  const rate = SERVICES[service] || SERVICES.Standard;
  const eta = new Date(from);
  if (service === 'Same Day') {
    eta.setHours(21, 0, 0, 0);
    if (eta <= from) eta.setDate(eta.getDate() + 1);
    return eta;
  }
  eta.setDate(eta.getDate() + rate.days);
  eta.setHours(18, 0, 0, 0);
  return eta;
}

export function formatDate(value, options = {}) {
  if (!value) return '—';
  return new Date(value).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    ...options,
  });
}

export function formatDateTime(value) {
  if (!value) return '—';
  return new Date(value).toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function formatShortDateTime(value) {
  if (!value) return '—';
  return new Date(value).toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function timeAgo(value) {
  if (!value) return '—';
  const seconds = Math.floor((Date.now() - new Date(value).getTime()) / 1000);
  if (seconds < 60) return 'just now';
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return formatDate(value, { year: undefined });
}

export function initials(name = '') {
  return String(name)
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('');
}

export function toDateInput(value = new Date()) {
  const date = new Date(value);
  const offset = date.getTimezoneOffset();
  return new Date(date.getTime() - offset * 60 * 1000).toISOString().slice(0, 10);
}

export async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const success = document.execCommand('copy');
    document.body.removeChild(textarea);
    return success;
  }
}
