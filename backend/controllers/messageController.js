import Message from '../models/Message.js';
import Trip from '../models/Trip.js';

export async function getTripMessages(req, res, next) {
  try {
    const trip = await Trip.findById(req.params.tripId);
    if (!trip) {
      return res.status(404).json({ message: 'Trip not found' });
    }

    const isMember = trip.members.some((m) => m.toString() === req.user._id.toString());
    if (!isMember) {
      return res.status(403).json({ message: 'Join this trip to access its group chat' });
    }

    const messages = await Message.find({ trip: trip._id })
      .populate('sender', 'name avatar')
      .sort({ createdAt: 1 })
      .limit(200);

    res.json({ messages });
  } catch (error) {
    next(error);
  }
}

export async function postTripMessage(req, res, next) {
  try {
    const { text } = req.body;
    if (!text || !text.trim()) {
      return res.status(400).json({ message: 'Message text is required' });
    }

    const trip = await Trip.findById(req.params.tripId);
    if (!trip) {
      return res.status(404).json({ message: 'Trip not found' });
    }

    const isMember = trip.members.some((m) => m.toString() === req.user._id.toString());
    if (!isMember) {
      return res.status(403).json({ message: 'Only trip companions can post messages' });
    }

    const msg = await Message.create({
      trip: trip._id,
      sender: req.user._id,
      text: text.trim(),
    });

    const populated = await msg.populate('sender', 'name avatar');
    res.status(201).json({ message: populated });
  } catch (error) {
    next(error);
  }
}
