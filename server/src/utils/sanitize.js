export function maskPhone(phone = '') {
  const digits = String(phone).replace(/\D/g, '');
  if (digits.length < 6) return '••••••';
  return `${digits.slice(0, 2)}••••${digits.slice(-2)}`;
}

function publicParty(party) {
  return {
    name: party?.name || '',
    phone: maskPhone(party?.phone || ''),
    address: {
      city: party?.address?.city || '',
      state: party?.address?.state || '',
      pincode: party?.address?.pincode || '',
    },
  };
}

/**
 * Strips private contact details from a shipment before exposing it publicly.
 * Internal dashboards use the full document instead.
 */
export function toPublicShipment(shipment) {
  const s = typeof shipment.toObject === 'function' ? shipment.toObject() : shipment;
  const agent = s.assignedAgent;

  return {
    id: s._id,
    trackingId: s.trackingId,
    status: s.status,
    service: s.service,
    charges: s.charges,
    estimatedDelivery: s.estimatedDelivery,
    deliveredAt: s.deliveredAt,
    createdAt: s.createdAt,
    updatedAt: s.updatedAt,
    sender: publicParty(s.sender),
    receiver: publicParty(s.receiver),
    parcel: {
      type: s.parcel?.type,
      weight: s.parcel?.weight,
      description: s.parcel?.description || '',
    },
    statusHistory: (s.statusHistory || []).map((entry) => ({
      status: entry.status,
      location: entry.location,
      note: entry.note,
      updatedBy: entry.updatedBy,
      at: entry.at,
    })),
    assignedAgent:
      agent && agent.name
        ? {
            name: agent.name,
            city: agent.city || '',
            vehicle: agent.vehicle || '',
            phone: maskPhone(agent.phone || ''),
          }
        : null,
    feedback: s.feedback?.rating
      ? {
          rating: s.feedback.rating,
          comment: s.feedback.comment || '',
          createdAt: s.feedback.createdAt,
        }
      : null,
  };
}
