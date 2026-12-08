import { Router } from 'express';
import { getTripMessages, postTripMessage } from '../controllers/messageController.js';
import { protect } from '../middleware/auth.js';

const router = Router();

router.get('/trip/:tripId', protect, getTripMessages);
router.post('/trip/:tripId', protect, postTripMessage);

export default router;
