import { Router } from 'express';
import {
  getTrips,
  getTripById,
  createTrip,
  updateTrip,
  deleteTrip,
  getMyTrips,
} from '../controllers/tripController.js';
import { protect, optionalAuth } from '../middleware/auth.js';

const router = Router();

router.get('/', getTrips);
router.get('/mine', protect, getMyTrips);
router.get('/:id', optionalAuth, getTripById);
router.post('/', protect, createTrip);
router.put('/:id', protect, updateTrip);
router.delete('/:id', protect, deleteTrip);

export default router;
