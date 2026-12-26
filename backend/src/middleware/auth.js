import jwt from 'jsonwebtoken';
import { User } from '../models/index.js';

export function signToken(user) {
  return jwt.sign(
    {
      sub: user._id.toString(),
      role: user.role,
      company: user.company.toString(),
    },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );
}

export async function protect(req, res, next) {
  try {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;
    if (!token) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.sub);
    if (!user) {
      return res.status(401).json({ error: 'User not found' });
    }
    if (user.isActive === false) {
      return res.status(403).json({ error: 'Account is inactive' });
    }

    req.user = user;
    next();
  } catch {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
}

export function requireManager(req, res, next) {
  if (req.user?.role !== 'Manager') {
    return res.status(403).json({ error: 'Manager role required for this action' });
  }
  next();
}

export function requireAdmin(req, res, next) {
  if (!['Admin', 'Super Admin'].includes(req.user?.role)) {
    return res.status(403).json({ error: 'Administrator role required for this action' });
  }
  next();
}
