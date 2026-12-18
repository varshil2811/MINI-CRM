import { Router } from 'express';
import {
  getCurrentAdmin,
  loginAdmin,
  registerAdmin,
} from '../controllers/authController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = Router();

router.post('/register', registerAdmin);
router.post('/login', loginAdmin);
router.get('/me', protect, getCurrentAdmin);

export default router;
