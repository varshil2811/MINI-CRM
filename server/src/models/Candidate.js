import mongoose from 'mongoose';
import {
  APPLICATION_STATUSES,
  DEFAULT_APPLICATION_STATUS,
} from '../constants/candidateStatus.js';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^[+]?[\d\s()-]{7,20}$/;

const candidateSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Candidate name is required'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters'],
      maxlength: [100, 'Name cannot exceed 100 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email address is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [EMAIL_REGEX, 'Please provide a valid email address'],
    },
    phone: {
      type: String,
      required: [true, 'Phone number is required'],
      trim: true,
      match: [PHONE_REGEX, 'Please provide a valid phone number (7-20 digits)'],
    },
    appliedPosition: {
      type: String,
      required: [true, 'Applied position is required'],
      trim: true,
      minlength: [2, 'Applied position must be at least 2 characters'],
      maxlength: [120, 'Applied position cannot exceed 120 characters'],
    },
    applicationStatus: {
      type: String,
      enum: {
        values: APPLICATION_STATUSES,
        message: `Application status must be one of: ${APPLICATION_STATUSES.join(', ')}`,
      },
      default: DEFAULT_APPLICATION_STATUS,
    },
  },
  {
    timestamps: { createdAt: 'createdAt', updatedAt: 'updatedAt' },
  }
);

candidateSchema.index({ applicationStatus: 1, createdAt: -1 });
candidateSchema.index({ name: 1 });

const Candidate = mongoose.model('Candidate', candidateSchema);

export default Candidate;
