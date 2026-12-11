import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import User from '../models/User.js';
import { loginSchema, validate } from '../middleware/validate.js';
import { protect, signToken } from '../middleware/auth.js';
import { asyncHandler, AppError } from '../utils/http.js';

const router = Router();

const loginLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many sign-in attempts. Please wait a few minutes.' },
});

router.post(
  '/login',
  loginLimiter,
  validate(loginSchema),
  asyncHandler(async (req, res) => {
    const { email, password } = req.body;
    const user = await User.findOne({ email }).select('+passwordHash');

    if (!user) throw new AppError(401, 'Incorrect email or password.');

    const matches = await user.comparePassword(password);
    if (!matches) throw new AppError(401, 'Incorrect email or password.');
    if (!user.active) throw new AppError(403, 'This account has been deactivated.');

    res.json({
      token: signToken(user),
      user: user.toJSON(),
    });
  })
);

router.get(
  '/me',
  protect,
  asyncHandler(async (req, res) => {
    res.json({ user: req.user.toJSON() });
  })
);

export default router;
