import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { users } from '../data/repo.js';

export function signToken(userId) {
  return jwt.sign({ sub: String(userId) }, env.jwtSecret, { expiresIn: env.jwtExpiresIn });
}

export async function authMiddleware(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;

  if (!token) {
    return res.status(401).json({ message: 'Authentication required.' });
  }

  try {
    const decoded = jwt.verify(token, env.jwtSecret);
    const user = await users.findById(decoded.sub);
    if (!user) {
      return res.status(401).json({ message: 'Account no longer exists.' });
    }
    req.user = user;
    req.userId = String(user._id);
    next();
  } catch {
    return res.status(401).json({ message: 'Invalid or expired token.' });
  }
}
