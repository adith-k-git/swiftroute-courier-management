import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { asyncHandler } from '../utils/http.js';

const secret = () => process.env.JWT_SECRET || 'swiftroute_dev_secret_change_me';

export function signToken(user) {
  return jwt.sign(
    { sub: user._id.toString(), role: user.role },
    secret(),
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
}

export const protect = asyncHandler(async (req, res, next) => {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;

  if (!token) {
    return res.status(401).json({ message: 'Please sign in to continue.' });
  }

  let payload;
  try {
    payload = jwt.verify(token, secret());
  } catch {
    return res.status(401).json({ message: 'Your session has expired. Please sign in again.' });
  }

  const user = await User.findById(payload.sub);
  if (!user || !user.active) {
    return res.status(401).json({ message: 'This account is unavailable. Contact an administrator.' });
  }

  req.user = user;
  return next();
});

export function authorize(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ message: 'You do not have permission to perform this action.' });
    }
    return next();
  };
}
