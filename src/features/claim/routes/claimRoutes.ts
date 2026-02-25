import { Router } from 'express';
import { submitNewClaim, fetchClaimStatus } from '../controllers/claimController';
import { protect } from '../../auth/middleware/authMiddleware';

const router = Router();

router.post('/', protect, submitNewClaim); 

router.get('/:id', protect, fetchClaimStatus);

export default router;