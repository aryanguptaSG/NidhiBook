import { Router } from 'express';
import { getTransactions, createTransaction, getDashboardSummary } from '../controllers/transactionController';
import { authenticateToken } from '../middleware/authMiddleware';

const router = Router();
router.use(authenticateToken);

router.get('/summary', getDashboardSummary);
router.get('/', getTransactions);
router.post('/', createTransaction);

export default router;
