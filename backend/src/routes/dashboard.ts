import express from 'express';
import {
  getDashboard,
  getMonthlyReport,
  getYearlyReport
} from '../controllers/dashboardController';
import { authenticateToken } from '../middleware/auth';

const router = express.Router();

// All dashboard routes require authentication
router.use(authenticateToken);

router.get('/', getDashboard);
router.get('/monthly-report', getMonthlyReport);
router.get('/yearly-report', getYearlyReport);

export default router;
