import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import Shipment from '../models/Shipment.js';
import User from '../models/User.js';
import { NEXT_STATUS, SERVICE_RATES, STATUS_FLOW } from '../config/constants.js';
import {
  assignAgentSchema,
  bookingSchema,
  feedbackSchema,
  updateStatusSchema,
  validate,
} from '../middleware/validate.js';
import { protect, authorize } from '../middleware/auth.js';
import { generateTrackingId } from '../utils/tracking.js';
import { calculateCharges, calculateEta } from '../utils/pricing.js';
import { toPublicShipment } from '../utils/sanitize.js';
import { asyncHandler, AppError, escapeRegex } from '../utils/http.js';
import { emitShipmentUpdate } from '../socket.js';

const router = Router();

const bookingLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many booking requests. Please try again in a minute.' },
});

const feedbackLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many feedback submissions. Please try again in a minute.' },
});

const agentFields = 'name email phone city vehicle active';

function populateAgent(query) {
  return query.populate('assignedAgent', agentFields);
}

/* ------------------------------------------------------------------ */
/* Public routes                                                       */
/* ------------------------------------------------------------------ */

router.post(
  '/',
  bookingLimiter,
  validate(bookingSchema),
  asyncHandler(async (req, res) => {
    const { sender, receiver, parcel, service } = req.body;
    const trackingId = await generateTrackingId();
    const charges = calculateCharges(service, parcel.weight);
    const estimatedDelivery = calculateEta(service);
    const bookedAt = new Date();

    const shipment = await Shipment.create({
      trackingId,
      sender,
      receiver,
      parcel,
      service,
      charges,
      estimatedDelivery,
      status: 'Booked',
      statusHistory: [
        {
          status: 'Booked',
          location: sender.address.city,
          note: `Booking confirmed for ${service.toLowerCase()} delivery.`,
          updatedBy: 'Customer',
          at: bookedAt,
        },
      ],
    });

    emitShipmentUpdate(shipment);

    res.status(201).json({
      message: 'Booking confirmed.',
      shipment: toPublicShipment(shipment),
    });
  })
);

router.get(
  '/track/:trackingId',
  asyncHandler(async (req, res) => {
    const trackingId = String(req.params.trackingId || '').trim().toUpperCase();
    const shipment = await populateAgent(Shipment.findOne({ trackingId }));

    if (!shipment) {
      throw new AppError(404, 'No shipment found with that tracking ID. Please check and try again.');
    }

    res.json({ shipment: toPublicShipment(shipment) });
  })
);

router.post(
  '/track/:trackingId/feedback',
  feedbackLimiter,
  validate(feedbackSchema),
  asyncHandler(async (req, res) => {
    const trackingId = String(req.params.trackingId || '').trim().toUpperCase();
    const shipment = await Shipment.findOne({ trackingId });

    if (!shipment) throw new AppError(404, 'Shipment not found.');
    if (shipment.status !== 'Delivered') {
      throw new AppError(400, 'Feedback can be submitted after the parcel is delivered.');
    }
    if (shipment.feedback?.rating) {
      throw new AppError(409, 'Feedback has already been submitted for this shipment.');
    }

    shipment.feedback = {
      rating: req.body.rating,
      comment: req.body.comment,
      createdAt: new Date(),
    };
    await shipment.save();
    await shipment.populate('assignedAgent', agentFields);
    emitShipmentUpdate(shipment);

    res.status(201).json({
      message: 'Thank you for your feedback.',
      shipment: toPublicShipment(shipment),
    });
  })
);

/* ------------------------------------------------------------------ */
/* Authenticated routes                                                */
/* ------------------------------------------------------------------ */

router.use(protect);

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, Number.parseInt(req.query.limit, 10) || 100));
    const query = {};

    if (req.user.role === 'agent') {
      query.assignedAgent = req.user._id;
    } else if (req.query.agent) {
      query.assignedAgent = req.query.agent;
    }

    if (req.query.status && STATUS_FLOW.includes(req.query.status)) {
      query.status = req.query.status;
    }

    const search = String(req.query.search || '').trim();
    if (search) {
      const rx = new RegExp(escapeRegex(search), 'i');
      query.$or = [
        { trackingId: rx },
        { 'sender.name': rx },
        { 'sender.phone': rx },
        { 'receiver.name': rx },
        { 'receiver.phone': rx },
        { 'receiver.address.city': rx },
      ];
    }

    const [shipments, total] = await Promise.all([
      populateAgent(
        Shipment.find(query)
          .sort({ createdAt: -1 })
          .skip((page - 1) * limit)
          .limit(limit)
      ),
      Shipment.countDocuments(query),
    ]);

    res.json({ shipments, total, page, pages: Math.ceil(total / limit) || 1 });
  })
);

router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const shipment = await populateAgent(Shipment.findById(req.params.id));
    if (!shipment) throw new AppError(404, 'Shipment not found.');

    if (
      req.user.role === 'agent' &&
      String(shipment.assignedAgent?._id) !== String(req.user._id)
    ) {
      throw new AppError(403, 'This shipment is not assigned to you.');
    }

    res.json({ shipment });
  })
);

router.put(
  '/:id/assign',
  authorize('admin'),
  validate(assignAgentSchema),
  asyncHandler(async (req, res) => {
    const { agentId } = req.body;
    const [shipment, agent] = await Promise.all([
      Shipment.findById(req.params.id),
      User.findOne({ _id: agentId, role: 'agent' }),
    ]);

    if (!shipment) throw new AppError(404, 'Shipment not found.');
    if (!agent) throw new AppError(404, 'Delivery agent not found.');
    if (!agent.active) throw new AppError(400, 'This agent is currently inactive.');
    if (shipment.status === 'Delivered') {
      throw new AppError(409, 'A delivered shipment cannot be reassigned.');
    }

    shipment.assignedAgent = agent._id;
    await shipment.save();
    await shipment.populate('assignedAgent', agentFields);
    emitShipmentUpdate(shipment);

    res.json({
      message: `${agent.name} has been assigned to ${shipment.trackingId}.`,
      shipment,
    });
  })
);

router.put(
  '/:id/status',
  authorize('admin', 'agent'),
  validate(updateStatusSchema),
  asyncHandler(async (req, res) => {
    const shipment = await Shipment.findById(req.params.id);
    if (!shipment) throw new AppError(404, 'Shipment not found.');

    if (req.user.role === 'agent') {
      if (!shipment.assignedAgent || String(shipment.assignedAgent) !== String(req.user._id)) {
        throw new AppError(403, 'This shipment is not assigned to you.');
      }
    }

    const expected = NEXT_STATUS[shipment.status];
    if (!expected) {
      throw new AppError(409, 'This shipment has already been delivered.');
    }
    if (req.body.status !== expected) {
      throw new AppError(400, `Status must move from “${shipment.status}” to “${expected}”.`);
    }
    if (expected === 'Dispatched' && !shipment.assignedAgent) {
      throw new AppError(409, 'Assign a delivery agent before dispatching this shipment.');
    }

    const defaultLocation =
      expected === 'Dispatched' ? shipment.sender.address.city : shipment.receiver.address.city;
    const defaultNotes = {
      Dispatched: 'Parcel picked up and dispatched from the origin hub.',
      'Out for Delivery': 'Parcel arrived at the destination hub and is out for delivery.',
      Delivered: 'Parcel delivered to the recipient.',
    };

    shipment.status = expected;
    if (expected === 'Delivered') shipment.deliveredAt = new Date();
    shipment.statusHistory.push({
      status: expected,
      location: req.body.location || defaultLocation,
      note: req.body.note || defaultNotes[expected],
      updatedBy:
        req.user.role === 'admin' ? `${req.user.name} (Admin)` : `${req.user.name} (Agent)`,
      at: new Date(),
    });

    await shipment.save();
    await shipment.populate('assignedAgent', agentFields);
    emitShipmentUpdate(shipment);

    res.json({
      message: `Shipment marked as ${expected}.`,
      shipment,
    });
  })
);

export default router;
