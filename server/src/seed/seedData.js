import dotenv from 'dotenv';
import mongoose from 'mongoose';
import Candidate from '../models/Candidate.js';
import { connectDB, ensureDefaultAdmin } from '../config/db.js';

dotenv.config();

const SAMPLE_CANDIDATES = [
  {
    name: 'Varshil Patel',
    email: 'varshil.patel@example.com',
    phone: '+91 98765 43210',
    appliedPosition: 'Full Stack Developer',
    applicationStatus: 'Interview',
  },
  {
    name: 'Ananya Sharma',
    email: 'ananya.sharma@example.com',
    phone: '+91 98230 11223',
    appliedPosition: 'Frontend Engineer (React)',
    applicationStatus: 'Applied',
  },
  {
    name: 'Rohan Mehta',
    email: 'rohan.mehta@example.com',
    phone: '+91 97654 33445',
    appliedPosition: 'Backend Engineer (Node.js)',
    applicationStatus: 'Selected',
  },
  {
    name: 'Priya Nair',
    email: 'priya.nair@example.com',
    phone: '+91 99887 66554',
    appliedPosition: 'UI/UX Designer',
    applicationStatus: 'Applied',
  },
  {
    name: 'Kabir Verma',
    email: 'kabir.verma@example.com',
    phone: '+91 91234 56789',
    appliedPosition: 'DevOps Engineer',
    applicationStatus: 'Rejected',
  },
  {
    name: 'Sneha Kulkarni',
    email: 'sneha.kulkarni@example.com',
    phone: '+91 93456 78901',
    appliedPosition: 'QA Automation Engineer',
    applicationStatus: 'Interview',
  },
];

async function runSeed() {
  const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/mini-staffing-crm';
  await connectDB(uri);
  await ensureDefaultAdmin();

  for (const item of SAMPLE_CANDIDATES) {
    await Candidate.updateOne(
      { email: item.email },
      { $setOnInsert: item },
      { upsert: true }
    );
  }

  const total = await Candidate.countDocuments();
  console.log(`Seed complete. Total candidates in database: ${total}`);
  await mongoose.disconnect();
}

runSeed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
