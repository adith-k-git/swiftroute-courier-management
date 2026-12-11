import { Router } from 'express';
import Shipment from '../models/Shipment.js';
import User from '../models/User.js';
import { STATUS_FLOW } from '../config/constants.js';
import { protect, authorize } from '../middleware/auth.js';
import { asyncHandler } from '../utils/http.js';

const router = Router();

router.get(
  '/stats',
  protect,
  authorize('admin'),
  asyncHandler(async (req, res) => {
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    const weekStart = new Date(startOfToday);
    weekStart.setDate(weekStart.getDate() - 6);

    const [totalShipments, activeDeliveries, deliveredToday, activeAgents, statusRows, ratingRow, weeklyRows, recentShipments, topAgentRows] =
      await Promise.all([
        Shipment.countDocuments(),
        Shipment.countDocuments({ status: { $ne: 'Delivered' } }),
        Shipment.countDocuments({ status: 'Delivered', deliveredAt: { $gte: startOfToday } }),
        User.countDocuments({ role: 'agent', active: true }),
        Shipment.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
        Shipment.aggregate([
          { $match: { 'feedback.rating': { $ne: null } } },
          { $group: { _id: null, avg: { $avg: '$feedback.rating' }, count: { $sum: 1 } } },
        ]),
        Shipment.aggregate([
          { $match: { createdAt: { $gte: weekStart } } },
          {
            $group: {
              _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
              count: { $sum: 1 },
            },
          },
        ]),
        Shipment.find()
          .populate('assignedAgent', 'name city vehicle')
          .sort({ createdAt: -1 })
          .limit(6),
        Shipment.aggregate([
          { $match: { assignedAgent: { $ne: null } } },
          {
            $group: {
              _id: '$assignedAgent',
              assigned: { $sum: 1 },
              active: { $sum: { $cond: [{ $ne: ['$status', 'Delivered'] }, 1, 0] } },
              delivered: { $sum: { $cond: [{ $eq: ['$status', 'Delivered'] }, 1, 0] } },
              rating: { $avg: '$feedback.rating' },
            },
          },
          { $sort: { delivered: -1, assigned: -1 } },
          { $limit: 4 },
          { $lookup: { from: 'users', localField: '_id', foreignField: '_id', as: 'agent' } },
          { $unwind: '$agent' },
          {
            $project: {
              _id: 0,
              id: '$_id',
              name: '$agent.name',
              city: '$agent.city',
              vehicle: '$agent.vehicle',
              assigned: 1,
              active: 1,
              delivered: 1,
              rating: 1,
            },
          },
        ]),
      ]);

    const statusMap = new Map(statusRows.map((row) => [row._id, row.count]));
    const statusCounts = STATUS_FLOW.map((status) => ({
      status,
      count: statusMap.get(status) || 0,
    }));

    const weeklyMap = new Map(weeklyRows.map((row) => [row._id, row.count]));
    const weekly = [];
    for (let i = 0; i < 7; i += 1) {
      const d = new Date(weekStart);
      d.setDate(d.getDate() + i);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
        d.getDate()
      ).padStart(2, '0')}`;
      weekly.push({
        date: key,
        label: d.toLocaleDateString('en-IN', { weekday: 'short' }),
        count: weeklyMap.get(key) || 0,
      });
    }

    res.json({
      totals: {
        shipments: totalShipments,
        activeDeliveries,
        deliveredToday,
        activeAgents,
        avgRating: ratingRow[0]?.avg ? Number(ratingRow[0].avg.toFixed(1)) : null,
        feedbackCount: ratingRow[0]?.count || 0,
      },
      statusCounts,
      weekly,
      recentShipments,
      topAgents: topAgentRows.map((row) => ({
        ...row,
        rating: row.rating ? Number(row.rating.toFixed(1)) : null,
      })),
    });
  })
);

export default router;
