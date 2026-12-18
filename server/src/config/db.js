import mongoose from 'mongoose';
import Admin from '../models/Admin.js';

export async function connectDB(uri) {
  if (!uri) {
    throw new Error('MONGO_URI is not defined in environment variables');
  }
  const conn = await mongoose.connect(uri);
  return conn;
}

export async function ensureDefaultAdmin() {
  const email = (process.env.ADMIN_EMAIL || 'admin@minicrm.com').toLowerCase().trim();
  const password = process.env.ADMIN_PASSWORD || 'Admin@123';
  const name = process.env.ADMIN_NAME || 'Staffing Admin';

  const existing = await Admin.findOne({ email });
  if (!existing) {
    await Admin.create({ name, email, password });
  }
}
