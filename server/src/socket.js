import { Server } from 'socket.io';

let io = null;

export function initSocket(httpServer) {
  io = new Server(httpServer, {
    cors: { origin: true, credentials: true },
  });

  io.on('connection', (socket) => {
    socket.emit('connected', { message: 'SwiftRoute live updates connected' });
    socket.on('track', (trackingId) => {
      if (typeof trackingId === 'string') socket.join(`track:${trackingId.toUpperCase()}`);
    });
  });

  return io;
}

/**
 * Broadcasts a minimal, non-sensitive update to every connected dashboard
 * and tracking page. Clients decide whether the update is relevant.
 */
export function emitShipmentUpdate(shipment) {
  if (!io || !shipment) return;
  io.emit('shipment:update', {
    trackingId: shipment.trackingId,
    status: shipment.status,
    updatedAt: new Date().toISOString(),
  });
}
