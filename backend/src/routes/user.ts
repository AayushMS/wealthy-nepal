import express from 'express';
import {
  getProfile,
  updateProfile,
  changePassword,
  completeOnboarding,
  deleteAccount
} from '../controllers/userController';
import { authenticateToken } from '../middleware/auth';

const router = express.Router();

// All user routes require authentication
router.use(authenticateToken);

router.get('/profile', getProfile);
router.patch('/profile', updateProfile);
router.post('/change-password', changePassword);
router.post('/complete-onboarding', completeOnboarding);
router.delete('/account', deleteAccount);

export default router;
