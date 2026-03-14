import express from 'express';
import {
  getGoals,
  getGoal,
  createGoal,
  updateGoal,
  deleteGoal,
  addContribution,
  getContributions
} from '../controllers/goalController';
import { authenticateToken } from '../middleware/auth';

const router = express.Router();

// All goal routes require authentication
router.use(authenticateToken);

router.get('/', getGoals);
router.get('/:id', getGoal);
router.post('/', createGoal);
router.patch('/:id', updateGoal);
router.delete('/:id', deleteGoal);
router.post('/:id/contributions', addContribution);
router.get('/:id/contributions', getContributions);

export default router;
