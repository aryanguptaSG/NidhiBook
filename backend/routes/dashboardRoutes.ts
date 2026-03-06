import { Router } from 'express';
import { getDashboardSummary } from '../controllers/transactionController';
import { authenticateToken } from '../middleware/authMiddleware';

const router = Router();

router.use(authenticateToken);

router.get('/', getDashboardSummary);

export default router;
