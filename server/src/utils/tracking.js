import { randomInt } from 'node:crypto';
import Shipment from '../models/Shipment.js';

const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

function randomCode(length = 4) {
  let output = '';
  for (let i = 0; i < length; i += 1) {
    output += ALPHABET[randomInt(0, ALPHABET.length)];
  }
  return output;
}

export function makeTrackingId(date = new Date()) {
  const yy = String(date.getFullYear()).slice(-2);
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  return `SR-${yy}${mm}${dd}-${randomCode(4)}`;
}

export async function generateTrackingId() {
  for (let attempt = 0; attempt < 10; attempt += 1) {
    const id = makeTrackingId();
    // eslint-disable-next-line no-await-in-loop
    const exists = await Shipment.exists({ trackingId: id });
    if (!exists) return id;
  }
  throw new Error('Could not generate a unique tracking ID. Please try again.');
}
