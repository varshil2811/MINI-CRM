import mongoose from 'mongoose';
import Candidate from '../models/Candidate.js';
import {
  APPLICATION_STATUSES,
  DEFAULT_APPLICATION_STATUS,
} from '../constants/candidateStatus.js';
import { AppError } from '../middleware/errorMiddleware.js';

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

async function getStatusCounts() {
  const aggregated = await Candidate.aggregate([
    {
      $group: {
        _id: '$applicationStatus',
        count: { $sum: 1 },
      },
    },
  ]);

  const counts = {
    total: 0,
    Applied: 0,
    Interview: 0,
    Selected: 0,
    Rejected: 0,
  };

  for (const row of aggregated) {
    if (Object.prototype.hasOwnProperty.call(counts, row._id)) {
      counts[row._id] = row.count;
    }
    counts.total += row.count;
  }

  return counts;
}

export async function getCandidates(req, res, next) {
  try {
    const { search, status } = req.query;
    const filter = {};

    if (status && status !== 'All') {
      const normalizedStatus = String(status).trim();
      if (!APPLICATION_STATUSES.includes(normalizedStatus)) {
        throw new AppError(
          `Invalid status filter. Allowed values: ${APPLICATION_STATUSES.join(', ')}`,
          400
        );
      }
      filter.applicationStatus = normalizedStatus;
    }

    if (search && String(search).trim() !== '') {
      const regex = new RegExp(escapeRegex(String(search).trim()), 'i');
      filter.$or = [{ name: regex }, { email: regex }];
    }

    const [candidates, counts] = await Promise.all([
      Candidate.find(filter).sort({ createdAt: -1 }),
      getStatusCounts(),
    ]);

    res.status(200).json({
      success: true,
      count: candidates.length,
      counts,
      data: candidates,
    });
  } catch (err) {
    next(err);
  }
}

export async function getCandidateById(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw new AppError('Invalid candidate ID format', 400);
    }

    const candidate = await Candidate.findById(id);
    if (!candidate) {
      throw new AppError('Candidate not found', 404);
    }

    res.status(200).json({
      success: true,
      data: candidate,
    });
  } catch (err) {
    next(err);
  }
}

export async function createCandidate(req, res, next) {
  try {
    const { name, email, phone, appliedPosition, applicationStatus } = req.body || {};

    const missing = [];
    if (!name || !String(name).trim()) missing.push('name');
    if (!email || !String(email).trim()) missing.push('email');
    if (!phone || !String(phone).trim()) missing.push('phone');
    if (!appliedPosition || !String(appliedPosition).trim()) missing.push('appliedPosition');

    if (missing.length > 0) {
      throw new AppError(`Missing required fields: ${missing.join(', ')}`, 400);
    }

    const normalizedEmail = String(email).toLowerCase().trim();
    const existing = await Candidate.findOne({ email: normalizedEmail });
    if (existing) {
      throw new AppError('A candidate with this email address already exists', 409);
    }

    const statusToUse =
      applicationStatus !== undefined && String(applicationStatus).trim() !== ''
        ? String(applicationStatus).trim()
        : DEFAULT_APPLICATION_STATUS;

    if (!APPLICATION_STATUSES.includes(statusToUse)) {
      throw new AppError(
        `Invalid applicationStatus. Allowed values: ${APPLICATION_STATUSES.join(', ')}`,
        400
      );
    }

    const candidate = await Candidate.create({
      name: String(name).trim(),
      email: normalizedEmail,
      phone: String(phone).trim(),
      appliedPosition: String(appliedPosition).trim(),
      applicationStatus: statusToUse,
    });

    res.status(201).json({
      success: true,
      message: 'Candidate created successfully',
      data: candidate,
    });
  } catch (err) {
    next(err);
  }
}

export async function updateCandidate(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw new AppError('Invalid candidate ID format', 400);
    }

    const candidate = await Candidate.findById(id);
    if (!candidate) {
      throw new AppError('Candidate not found', 404);
    }

    const allowedFields = [
      'name',
      'email',
      'phone',
      'appliedPosition',
      'applicationStatus',
    ];
    const updates = {};

    for (const field of allowedFields) {
      if (req.body && req.body[field] !== undefined) {
        updates[field] =
          field === 'email'
            ? String(req.body[field]).toLowerCase().trim()
            : String(req.body[field]).trim();
      }
    }

    if (Object.keys(updates).length === 0) {
      throw new AppError('No valid fields provided for update', 400);
    }

    if (
      updates.applicationStatus !== undefined &&
      !APPLICATION_STATUSES.includes(updates.applicationStatus)
    ) {
      throw new AppError(
        `Invalid applicationStatus. Allowed values: ${APPLICATION_STATUSES.join(', ')}`,
        400
      );
    }

    if (updates.email && updates.email !== candidate.email) {
      const duplicate = await Candidate.findOne({
        email: updates.email,
        _id: { $ne: id },
      });
      if (duplicate) {
        throw new AppError('Another candidate with this email address already exists', 409);
      }
    }

    const updated = await Candidate.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true,
    });

    res.status(200).json({
      success: true,
      message: 'Candidate updated successfully',
      data: updated,
    });
  } catch (err) {
    next(err);
  }
}

export async function deleteCandidate(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw new AppError('Invalid candidate ID format', 400);
    }

    const deleted = await Candidate.findByIdAndDelete(id);
    if (!deleted) {
      throw new AppError('Candidate not found', 404);
    }

    res.status(200).json({
      success: true,
      message: 'Candidate deleted successfully',
      data: { id: deleted._id },
    });
  } catch (err) {
    next(err);
  }
}
