import { Router } from 'express';
import User from '../models/User.js';
import Shipment from '../models/Shipment.js';
import {
  createAgentSchema,
  updateAgentSchema,
  validate,
} from '../middleware/validate.js';
import { protect, authorize } from '../middleware/auth.js';
import { asyncHandler, AppError } from '../utils/http.js';

const router = Router();

router.use(protect);

router.get(
  '/',
  authorize('admin'),
  asyncHandler(async (req, res) => {
    const agents = await User.find({ role: 'agent' }).sort({ createdAt: 1 });
    const ids = agents.map((agent) => agent._id);

    const stats = await Shipment.aggregate([
      { $match: { assignedAgent: { $in: ids } } },
      {
        $group: {
          _id: '$assignedAgent',
          totalAssigned: { $sum: 1 },
          active: { $sum: { $cond: [{ $ne: ['$status', 'Delivered'] }, 1, 0] } },
          delivered: { $sum: { $cond: [{ $eq: ['$status', 'Delivered'] }, 1, 0] } },
          avgRating: { $avg: '$feedback.rating' },
        },
      },
    ]);

    const statsMap = new Map(stats.map((row) => [String(row._id), row]));

    const payload = agents.map((agent) => {
      const row = statsMap.get(String(agent._id));
      return {
        ...agent.toJSON(),
        stats: {
          totalAssigned: row?.totalAssigned || 0,
          active: row?.active || 0,
          delivered: row?.delivered || 0,
          avgRating: row?.avgRating ? Number(row.avgRating.toFixed(1)) : null,
        },
      };
    });

    res.json({ agents: payload });
  })
);

router.post(
  '/',
  authorize('admin'),
  validate(createAgentSchema),
  asyncHandler(async (req, res) => {
    const exists = await User.exists({ email: req.body.email });
    if (exists) throw new AppError(409, 'An account with that email already exists.');

    const passwordHash = await User.hashPassword(req.body.password);
    const agent = await User.create({
      name: req.body.name,
      email: req.body.email,
      phone: req.body.phone,
      city: req.body.city,
      vehicle: req.body.vehicle,
      passwordHash,
      role: 'agent',
    });

    res.status(201).json({
      message: `${agent.name} has been added to the fleet.`,
      agent: { ...agent.toJSON(), stats: { totalAssigned: 0, active: 0, delivered: 0, avgRating: null } },
    });
  })
);

router.put(
  '/:id',
  authorize('admin'),
  validate(updateAgentSchema),
  asyncHandler(async (req, res) => {
    const agent = await User.findOne({ _id: req.params.id, role: 'agent' });
    if (!agent) throw new AppError(404, 'Delivery agent not found.');

    const { password, ...updates } = req.body;
    Object.assign(agent, updates);
    if (password) agent.passwordHash = await User.hashPassword(password);

    await agent.save();

    res.json({
      message: 'Agent details updated.',
      agent: agent.toJSON(),
    });
  })
);

export default router;
