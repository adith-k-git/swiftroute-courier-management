import { z } from 'zod';
import { PARCEL_TYPES, STATUS_FLOW } from '../config/constants.js';

const phone = z
  .string()
  .trim()
  .regex(/^[6-9]\d{9}$/, 'Enter a valid 10-digit mobile number');

const email = z.preprocess(
  (value) => (value === '' || value === null ? undefined : value),
  z.string().trim().email('Enter a valid email address').max(120).optional()
);

const address = z.object({
  line: z.string().trim().min(3, 'Address is required').max(150),
  city: z.string().trim().min(2, 'City is required').max(60),
  state: z.string().trim().min(2, 'State is required').max(60),
  pincode: z.string().trim().regex(/^\d{6}$/, 'Enter a valid 6-digit pincode'),
});

const party = z.object({
  name: z.string().trim().min(3, 'Full name is required').max(80),
  phone,
  email,
  address,
});

const password = z.string().min(6, 'Password must be at least 6 characters').max(100);

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email('Enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
});

export const bookingSchema = z.object({
  sender: party,
  receiver: party,
  parcel: z.object({
    type: z.enum(PARCEL_TYPES, { message: 'Choose a parcel type' }),
    weight: z.coerce
      .number({ invalid_type_error: 'Enter the parcel weight' })
      .min(0.1, 'Weight must be at least 0.1 kg')
      .max(50, 'Weight cannot exceed 50 kg'),
    description: z.string().trim().max(300).optional().default(''),
    declaredValue: z.coerce.number().min(0).max(1000000).optional().default(0),
  }),
  service: z.enum(['Standard', 'Express', 'Same Day'], { message: 'Choose a service' }),
});

export const assignAgentSchema = z.object({
  agentId: z.string().regex(/^[a-f\d]{24}$/i, 'Choose a valid delivery agent'),
});

export const updateStatusSchema = z.object({
  status: z.enum(STATUS_FLOW, { message: 'Invalid shipment status' }),
  location: z.string().trim().max(100).optional().default(''),
  note: z.string().trim().max(300).optional().default(''),
});

export const feedbackSchema = z.object({
  rating: z.coerce.number().int().min(1, 'Choose a rating').max(5),
  comment: z.string().trim().max(500).optional().default(''),
});

export const createAgentSchema = z.object({
  name: z.string().trim().min(3, 'Full name is required').max(80),
  email: z.string().trim().toLowerCase().email('Enter a valid email address'),
  password,
  phone,
  city: z.string().trim().min(2, 'City is required').max(60),
  vehicle: z.string().trim().max(40).optional().default('Bike'),
});

export const updateAgentSchema = z
  .object({
    name: z.string().trim().min(3).max(80).optional(),
    phone: phone.optional(),
    city: z.string().trim().min(2).max(60).optional(),
    vehicle: z.string().trim().max(40).optional(),
    active: z.boolean().optional(),
    password: password.optional(),
  })
  .refine((data) => Object.keys(data).length > 0, { message: 'Nothing to update' });

export function validate(schema) {
  return (req, res, next) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      const fieldErrors = result.error.flatten().fieldErrors;
      return res.status(422).json({
        message: 'Please check the highlighted fields.',
        errors: fieldErrors,
      });
    }
    req.body = result.data;
    return next();
  };
}
