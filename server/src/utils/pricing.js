import { SERVICE_RATES } from '../config/constants.js';

export function calculateCharges(service, weight) {
  const rate = SERVICE_RATES[service];
  if (!rate) throw new Error(`Unknown service: ${service}`);

  const billableWeight = Math.max(1, Math.ceil(Number(weight) || 0));
  return Math.round(rate.base + rate.perKg * billableWeight);
}

export function calculateEta(service, from = new Date()) {
  const rate = SERVICE_RATES[service];
  if (!rate) throw new Error(`Unknown service: ${service}`);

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
