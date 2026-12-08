import mongoose from 'mongoose';

const joinRequestSchema = new mongoose.Schema(
  {
    trip: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Trip',
      required: true,
    },
    requester: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    message: {
      type: String,
      trim: true,
      maxlength: [500, 'Intro message cannot exceed 500 characters'],
      default: '',
    },
    status: {
      type: String,
      enum: ['pending', 'accepted', 'rejected', 'withdrawn'],
      default: 'pending',
    },
  },
  { timestamps: true }
);

// Prevent duplicate join requests by the same user for the same trip
joinRequestSchema.index({ trip: 1, requester: 1 }, { unique: true });

export default mongoose.model('JoinRequest', joinRequestSchema);
