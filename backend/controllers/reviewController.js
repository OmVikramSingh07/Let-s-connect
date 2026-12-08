import Review from '../models/Review.js';
import Trip from '../models/Trip.js';

export async function createReview(req, res, next) {
  try {
    const { tripId, revieweeId, rating, comment = '' } = req.body;
    if (!tripId || !revieweeId || !rating) {
      return res.status(400).json({ message: 'Trip, co-traveler, and rating are required' });
    }

    if (revieweeId === req.user._id.toString()) {
      return res.status(400).json({ message: 'You cannot review yourself' });
    }

    const trip = await Trip.findById(tripId);
    if (!trip) {
      return res.status(404).json({ message: 'Trip not found' });
    }

    const memberIds = trip.members.map((m) => m.toString());
    if (!memberIds.includes(req.user._id.toString()) || !memberIds.includes(revieweeId)) {
      return res.status(403).json({
        message: 'Both reviewer and co-traveler must be confirmed members of this trip',
      });
    }

    const review = await Review.create({
      trip: tripId,
      reviewer: req.user._id,
      reviewee: revieweeId,
      rating: Number(rating),
      comment,
    });

    const populated = await Review.findById(review._id)
      .populate('reviewer', 'name avatar location')
      .populate('reviewee', 'name avatar');

    res.status(201).json({ review: populated });
  } catch (error) {
    next(error);
  }
}

export async function getUserReviews(req, res, next) {
  try {
    const reviews = await Review.find({ reviewee: req.params.userId })
      .populate('reviewer', 'name avatar location')
      .populate('trip', 'title destination')
      .sort({ createdAt: -1 });

    res.json({ reviews });
  } catch (error) {
    next(error);
  }
}

export async function getTripReviews(req, res, next) {
  try {
    const reviews = await Review.find({ trip: req.params.tripId })
      .populate('reviewer', 'name avatar location')
      .populate('reviewee', 'name avatar')
      .sort({ createdAt: -1 });

    res.json({ reviews });
  } catch (error) {
    next(error);
  }
}
