import { Router } from 'express';
import {
  createJoinRequest,
  getTripRequests,
  getMyRequests,
  respondToRequest,
  withdrawRequest,
} from '../controllers/requestController.js';
import { protect } from '../middleware/auth.js';

const router = Router();

router.get('/mine', protect, getMyRequests);
router.get('/trip/:tripId', protect, getTripRequests);
router.post('/trip/:tripId', protect, createJoinRequest);
router.patch('/:requestId', protect, respondToRequest);
router.delete('/:requestId', protect, withdrawRequest);

export default router;
