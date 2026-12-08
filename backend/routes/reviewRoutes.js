import { Router } from 'express';
import {
  createReview,
  getUserReviews,
  getTripReviews,
} from '../controllers/reviewController.js';
import { protect } from '../middleware/auth.js';

const router = Router();

router.post('/', protect, createReview);
router.get('/user/:userId', getUserReviews);
router.get('/trip/:tripId', getTripReviews);

export default router;
