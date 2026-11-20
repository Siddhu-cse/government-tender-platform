import jwt from 'jsonwebtoken';
import { toPublicUser } from '../models/User.js';

export function createAuthMiddleware(getDatabase) {
  const protect = async (req, res, next) => {
    const token = req.cookies?.token;

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized. Please login.'
      });
    }

    if (!process.env.JWT_SECRET) {
      return next(new Error('JWT_SECRET is required to verify login tokens.'));
    }

    let decoded;

    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch {
      return res.status(401).json({
        success: false,
        message: 'Invalid or expired token.'
      });
    }

    if (!decoded || typeof decoded.id !== 'string') {
      return res.status(401).json({
        success: false,
        message: 'Invalid or expired token.'
      });
    }

    const database = getDatabase();

    if (!database) {
      return res.status(503).json({
        success: false,
        message: 'Database is unavailable. Please try again later.'
      });
    }

    try {
      const user = await database.collection('users').findOne(
        { id: decoded.id },
        {
          projection: {
            _id: 0,
            id: 1,
            fullName: 1,
            email: 1,
            role: 1,
            accountType: 1
          }
        }
      );

      if (!user) {
        return res.status(401).json({
          success: false,
          message: 'User account not found.'
        });
      }

      req.user = toPublicUser(user);
      return next();
    } catch (error) {
      return next(error);
    }
  };

  const adminOnly = (req, res, next) => {
    if (req.user?.role === 'admin') {
      return next();
    }

    return res.status(403).json({
      success: false,
      message: 'Access denied. Admin only.'
    });
  };

  return { protect, adminOnly };
}
