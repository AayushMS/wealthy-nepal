import express from 'express';
import {
  getBudgets,
  getBudget,
  createBudget,
  updateBudget,
  deleteBudget,
  getBudgetSummary
} from '../controllers/budgetController';
import { authenticateToken } from '../middleware/auth';

const router = express.Router();

// All budget routes require authentication
router.use(authenticateToken);

router.get('/', getBudgets);
router.get('/summary', getBudgetSummary);
router.get('/:id', getBudget);
router.post('/', createBudget);
router.patch('/:id', updateBudget);
router.delete('/:id', deleteBudget);

export default router;
