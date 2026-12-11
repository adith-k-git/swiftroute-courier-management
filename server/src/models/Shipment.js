import mongoose from 'mongoose';
import { PARCEL_TYPES, STATUS_FLOW } from '../config/constants.js';

const addressSchema = new mongoose.Schema(
  {
    line: { type: String, required: true, trim: true },
    city: { type: String, required: true, trim: true },
    state: { type: String, required: true, trim: true },
    pincode: { type: String, required: true, trim: true },
  },
  { _id: false }
);

const partySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    email: { type: String, trim: true, lowercase: true, default: '' },
    address: { type: addressSchema, required: true },
  },
  { _id: false }
);

const historySchema = new mongoose.Schema(
  {
    status: { type: String, enum: STATUS_FLOW, required: true },
    location: { type: String, trim: true, default: '' },
    note: { type: String, trim: true, default: '' },
    updatedBy: { type: String, trim: true, default: 'System' },
    at: { type: Date, default: Date.now },
  },
  { _id: false }
);

const feedbackSchema = new mongoose.Schema(
  {
    rating: { type: Number, min: 1, max: 5, required: true },
    comment: { type: String, trim: true, maxlength: 500, default: '' },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const shipmentSchema = new mongoose.Schema(
  {
    trackingId: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
      index: true,
    },
    sender: { type: partySchema, required: true },
    receiver: { type: partySchema, required: true },
    parcel: {
      type: {
        type: String,
        enum: PARCEL_TYPES,
        required: true,
      },
      weight: { type: Number, required: true, min: 0.1, max: 50 },
      description: { type: String, trim: true, maxlength: 300, default: '' },
      declaredValue: { type: Number, min: 0, default: 0 },
    },
    service: {
      type: String,
      enum: ['Standard', 'Express', 'Same Day'],
      required: true,
    },
    charges: { type: Number, required: true, min: 0 },
    estimatedDelivery: { type: Date, required: true },
    status: {
      type: String,
      enum: STATUS_FLOW,
      default: 'Booked',
      index: true,
    },
    assignedAgent: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
      index: true,
    },
    statusHistory: { type: [historySchema], default: [] },
    feedback: { type: feedbackSchema, default: null },
    deliveredAt: { type: Date, default: null },
  },
  { timestamps: true }
);

shipmentSchema.index({ trackingId: 'text', 'sender.name': 'text', 'receiver.name': 'text' });

const Shipment = mongoose.model('Shipment', shipmentSchema);

export default Shipment;
