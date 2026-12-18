import { Router } from 'express';
import {
  createCandidate,
  deleteCandidate,
  getCandidateById,
  getCandidates,
  updateCandidate,
} from '../controllers/candidateController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = Router();

router.use(protect);

router.route('/').get(getCandidates).post(createCandidate);
router.route('/:id').get(getCandidateById).put(updateCandidate).delete(deleteCandidate);

export default router;
