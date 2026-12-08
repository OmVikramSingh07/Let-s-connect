import mongoose from 'mongoose';

const messageSchema = new mongoose.Schema(
  {
    trip: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Trip',
      required: true,
    },
    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    text: {
      type: String,
      required: [true, 'Message text cannot be empty'],
      trim: true,
      maxlength: [1500, 'Message cannot exceed 1500 characters'],
    },
  },
  { timestamps: true }
);

messageSchema.index({ trip: 1, createdAt: 1 });

export default mongoose.model('Message', messageSchema);
