import mongoose from 'mongoose';

const itineraryItemSchema = new mongoose.Schema(
  {
    day: { type: Number, required: true, min: 1 },
    title: { type: String, required: true, trim: true, maxlength: 120 },
    details: { type: String, trim: true, maxlength: 500, default: '' },
  },
  { _id: false }
);

const tripSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Trip title is required'],
      trim: true,
      maxlength: [120, 'Title cannot exceed 120 characters'],
    },
    destination: {
      type: String,
      required: [true, 'Destination is required'],
      trim: true,
      maxlength: [120, 'Destination cannot exceed 120 characters'],
    },
    summary: {
      type: String,
      required: [true, 'Short summary is required'],
      trim: true,
      maxlength: [260, 'Summary cannot exceed 260 characters'],
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      maxlength: [3000, 'Description cannot exceed 3000 characters'],
    },
    coverImage: {
      type: String,
      trim: true,
      default:
        'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/49/1000_Year_loop.jpg/1280px-1000_Year_loop.jpg',
    },
    category: {
      type: String,
      enum: ['Backpacking', 'Road trip', 'Cultural', 'Trekking'],
      required: true,
      default: 'Backpacking',
    },
    season: {
      type: String,
      enum: ['3-season', '4-season', 'All-season'],
      default: '3-season',
    },
    startDate: {
      type: Date,
      required: [true, 'Start date is required'],
    },
    endDate: {
      type: Date,
      required: [true, 'End date is required'],
    },
    durationDays: {
      type: Number,
      min: 1,
    },
    budgetEstimate: {
      type: Number,
      required: [true, 'Estimated budget is required'],
      min: [0, 'Budget cannot be negative'],
    },
    maxCompanions: {
      type: Number,
      required: [true, 'Group capacity is required'],
      min: [2, 'A trip must allow at least 2 travelers (including organizer)'],
      max: [20, 'Group capacity cannot exceed 20'],
      default: 4,
    },
    creator: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    members: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
    itinerary: {
      type: [itineraryItemSchema],
      default: [],
    },
    tags: {
      type: [String],
      default: [],
    },
    isNewListing: {
      type: Boolean,
      default: false,
    },
    status: {
      type: String,
      enum: ['open', 'full', 'completed', 'cancelled'],
      default: 'open',
    },
  },
  { timestamps: true }
);

tripSchema.index({ category: 1, startDate: 1, budgetEstimate: 1 });
tripSchema.index({ title: 'text', destination: 'text', summary: 'text', tags: 'text' });

tripSchema.pre('validate', function syncTripDerivedFields(next) {
  if (this.startDate && this.endDate) {
    const start = new Date(this.startDate);
    const end = new Date(this.endDate);
    if (end < start) {
      return next(new Error('End date must be on or after start date'));
    }
    const diffMs = end.getTime() - start.getTime();
    this.durationDays = Math.max(1, Math.round(diffMs / (1000 * 60 * 60 * 24)) + 1);
  }

  if (this.creator && (!this.members || this.members.length === 0)) {
    this.members = [this.creator];
  }

  if (this.status !== 'completed' && this.status !== 'cancelled') {
    const count = Array.isArray(this.members) ? this.members.length : 1;
    this.status = count >= this.maxCompanions ? 'full' : 'open';
  }

  next();
});

export default mongoose.model('Trip', tripSchema);
