import jwt from 'jsonwebtoken';
import Admin from '../models/Admin.js';
import { AppError } from './errorMiddleware.js';

export async function protect(req, res, next) {
  try {
    if (process.env.AUTH_ENABLED === 'false') {
      req.admin = {
        id: 'demo-admin',
        name: process.env.ADMIN_NAME || 'Staffing Admin',
        email: process.env.ADMIN_EMAIL || 'admin@minicrm.com',
        role: 'admin',
      };
      return next();
    }

    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new AppError('Authentication required. Please log in as admin.', 401);
    }

    const token = authHeader.split(' ')[1];
    if (!token) {
      throw new AppError('Authentication token missing.', 401);
    }

    const secret = process.env.JWT_SECRET;
    if (!secret) {
      throw new AppError('JWT_SECRET is not configured on the server.', 500);
    }

    const decoded = jwt.verify(token, secret);
    const admin = await Admin.findById(decoded.id).select('-password');
    if (!admin) {
      throw new AppError('Admin account associated with this token no longer exists.', 401);
    }

    req.admin = admin;
    return next();
  } catch (err) {
    return next(err);
  }
}
