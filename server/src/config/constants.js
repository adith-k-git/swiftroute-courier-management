export const STATUS_FLOW = ['Booked', 'Dispatched', 'Out for Delivery', 'Delivered'];

export const NEXT_STATUS = {
  Booked: 'Dispatched',
  Dispatched: 'Out for Delivery',
  'Out for Delivery': 'Delivered',
  Delivered: null,
};

export const SERVICE_RATES = {
  Standard: { label: 'Standard', base: 49, perKg: 15, days: 5, blurb: 'Reliable and economical' },
  Express: { label: 'Express', base: 99, perKg: 25, days: 2, blurb: 'Priority handling' },
  'Same Day': { label: 'Same Day', base: 199, perKg: 40, days: 0, blurb: 'Delivered today' },
};

export const PARCEL_TYPES = ['Document', 'Parcel', 'Fragile', 'Electronics', 'Other'];

export const ROLES = ['admin', 'agent'];
