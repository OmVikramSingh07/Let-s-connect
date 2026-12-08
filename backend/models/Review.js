import mongoose from 'mongoose';
import User from './User.js';

const reviewSchema = new mongoose.Schema(
  {
    trip: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Trip',
      required: true,
    },
    reviewer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    reviewee: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    rating: {
      type: Number,
      required: [true, 'Rating is required'],
      min: [1, 'Rating must be between 1 and 5'],
      max: [5, 'Rating must be between 1 and 5'],
    },
    comment: {
      type: String,
      trim: true,
      maxlength: [600, 'Review comment cannot exceed 600 characters'],
      default: '',
    },
  },
  { timestamps: true }
);

// Prevent duplicate reviews for the same co-traveler on the same trip
reviewSchema.index({ trip: 1, reviewer: 1, reviewee: 1 }, { unique: true });

/**
 * Recompute average rating & count on the reviewed User document.
 */
reviewSchema.statics.recalculateUserRating = async function recalculateUserRating(userId) {
  const stats = await this.aggregate([
    { $match: { reviewee: new mongoose.Types.ObjectId(userId) } },
    {
      $group: {
        _id: '$reviewee',
        ratingAverage: { $avg: '$rating' },
        ratingCount: { $sum: 1 },
      },
    },
  ]);

  if (stats.length > 0) {
    await User.findByIdAndUpdate(userId, {
      ratingAverage: Math.round(stats[0].ratingAverage * 10) / 10,
      ratingCount: stats[0].ratingCount,
    });
  } else {
    await User.findByIdAndUpdate(userId, {
      ratingAverage: 0,
      ratingCount: 0,
    });
  }
};

reviewSchema.post('save', async function updateRatingAfterSave() {
  await this.constructor.recalculateUserRating(this.reviewee);
});

reviewSchema.post('findOneAndDelete', async function updateRatingAfterDelete(doc) {
  if (doc) {
    await doc.constructor.recalculateUserRating(doc.reviewee);
  }
});

export default mongoose.model('Review', reviewSchema);
