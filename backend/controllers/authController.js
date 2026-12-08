import User from '../models/User.js';
import Trip from '../models/Trip.js';
import Review from '../models/Review.js';
import { signToken } from '../middleware/auth.js';

function sanitizeUser(user) {
  return {
    _id: user._id,
    name: user.name,
    email: user.email,
    bio: user.bio,
    location: user.location,
    avatar: user.avatar,
    travelStyle: user.travelStyle,
    languages: user.languages,
    ratingAverage: user.ratingAverage,
    ratingCount: user.ratingCount,
    tripsCompleted: user.tripsCompleted,
    createdAt: user.createdAt,
  };
}

export async function register(req, res, next) {
  try {
    const { name, email, password, bio, location, travelStyle, avatar } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required' });
    }

    const existing = await User.findOne({ email: email.toLowerCase().trim() });
    if (existing) {
      return res.status(409).json({ message: 'An account with this email already exists' });
    }

    const user = await User.create({
      name,
      email,
      password,
      bio: bio || '',
      location: location || '',
      travelStyle: travelStyle || 'Backpacking',
      avatar: avatar || '',
    });

    const token = signToken(user._id);
    res.status(201).json({ token, user: sanitizeUser(user) });
  } catch (error) {
    next(error);
  }
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+password');
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const token = signToken(user._id);
    res.json({ token, user: sanitizeUser(user) });
  } catch (error) {
    next(error);
  }
}

export async function getMe(req, res) {
  res.json({ user: sanitizeUser(req.user) });
}

export async function updateProfile(req, res, next) {
  try {
    const allowedFields = ['name', 'bio', 'location', 'avatar', 'travelStyle', 'languages'];
    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    const updated = await User.findByIdAndUpdate(req.user._id, updates, {
      new: true,
      runValidators: true,
    }).select('-password');

    res.json({ user: sanitizeUser(updated) });
  } catch (error) {
    next(error);
  }
}

export async function getUserProfile(req, res, next) {
  try {
    const user = await User.findById(req.params.id).select('-password -email');
    if (!user) {
      return res.status(404).json({ message: 'Traveler not found' });
    }

    const [trips, reviews] = await Promise.all([
      Trip.find({ creator: user._id })
        .sort({ startDate: 1 })
        .limit(6)
        .select('title destination coverImage startDate durationDays budgetEstimate status maxCompanions members'),
      Review.find({ reviewee: user._id })
        .populate('reviewer', 'name avatar location')
        .populate('trip', 'title destination')
        .sort({ createdAt: -1 })
        .limit(10),
    ]);

    res.json({ user, trips, reviews });
  } catch (error) {
    next(error);
  }
}
