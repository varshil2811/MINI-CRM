import jwt from 'jsonwebtoken';
import Admin from '../models/Admin.js';
import { AppError } from '../middleware/errorMiddleware.js';

function signToken(adminId) {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new AppError('JWT_SECRET is not configured on the server.', 500);
  }
  return jwt.sign({ id: adminId }, secret, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
}

function serializeAdmin(admin) {
  return {
    id: admin._id || admin.id,
    name: admin.name,
    email: admin.email,
    role: admin.role || 'admin',
  };
}

export async function registerAdmin(req, res, next) {
  try {
    const { name, email, password } = req.body || {};

    if (!name || !email || !password) {
      throw new AppError('Name, email, and password are required.', 400);
    }

    const normalizedEmail = String(email).toLowerCase().trim();
    const existing = await Admin.findOne({ email: normalizedEmail });
    if (existing) {
      throw new AppError('An admin account with this email already exists.', 409);
    }

    const admin = await Admin.create({
      name: String(name).trim(),
      email: normalizedEmail,
      password: String(password),
    });

    const token = signToken(admin._id);

    res.status(201).json({
      success: true,
      message: 'Admin account registered successfully',
      token,
      admin: serializeAdmin(admin),
    });
  } catch (err) {
    next(err);
  }
}

export async function loginAdmin(req, res, next) {
  try {
    const { email, password } = req.body || {};

    if (!email || !password) {
      throw new AppError('Email and password are required.', 400);
    }

    const normalizedEmail = String(email).toLowerCase().trim();
    const admin = await Admin.findOne({ email: normalizedEmail }).select('+password');

    if (!admin || !(await admin.comparePassword(String(password)))) {
      throw new AppError('Invalid email or password.', 401);
    }

    const token = signToken(admin._id);

    res.status(200).json({
      success: true,
      message: 'Logged in successfully',
      token,
      admin: serializeAdmin(admin),
    });
  } catch (err) {
    next(err);
  }
}

export async function getCurrentAdmin(req, res) {
  res.status(200).json({
    success: true,
    admin: serializeAdmin(req.admin),
  });
}
