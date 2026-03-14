import express from 'express';
import {
  getBills,
  getBill,
  createBill,
  updateBill,
  deleteBill,
  markBillAsPaid,
  getUpcomingBills
} from '../controllers/billController';
import { authenticateToken } from '../middleware/auth';

const router = express.Router();

// All bill routes require authentication
router.use(authenticateToken);

router.get('/', getBills);
router.get('/upcoming', getUpcomingBills);
router.get('/:id', getBill);
router.post('/', createBill);
router.patch('/:id', updateBill);
router.delete('/:id', deleteBill);
router.post('/:id/pay', markBillAsPaid);

export default router;
