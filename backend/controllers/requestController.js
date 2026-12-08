import JoinRequest from '../models/JoinRequest.js';
import Trip from '../models/Trip.js';

export async function createJoinRequest(req, res, next) {
  try {
    const { tripId } = req.params;
    const { message = '' } = req.body;

    const trip = await Trip.findById(tripId);
    if (!trip) {
      return res.status(404).json({ message: 'Trip not found' });
    }

    if (trip.creator.toString() === req.user._id.toString()) {
      return res.status(400).json({ message: 'You are already the organizer of this trip' });
    }

    if (trip.members.some((m) => m.toString() === req.user._id.toString())) {
      return res.status(400).json({ message: 'You have already joined this trip' });
    }

    if (trip.members.length >= trip.maxCompanions || trip.status === 'full') {
      return res.status(400).json({ message: 'This trip has no remaining spots' });
    }

    const existing = await JoinRequest.findOne({ trip: tripId, requester: req.user._id });
    if (existing) {
      if (existing.status === 'withdrawn') {
        existing.status = 'pending';
        existing.message = message;
        await existing.save();
        return res.status(201).json({ request: existing });
      }
      return res.status(409).json({ message: `You already have a ${existing.status} request for this trip` });
    }

    const request = await JoinRequest.create({
      trip: tripId,
      requester: req.user._id,
      message,
    });

    const populated = await request.populate('requester', 'name avatar location travelStyle ratingAverage ratingCount');
    res.status(201).json({ request: populated });
  } catch (error) {
    next(error);
  }
}

export async function getTripRequests(req, res, next) {
  try {
    const trip = await Trip.findById(req.params.tripId);
    if (!trip) {
      return res.status(404).json({ message: 'Trip not found' });
    }

    if (trip.creator.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Only the trip organizer can view join requests' });
    }

    const requests = await JoinRequest.find({ trip: trip._id })
      .populate('requester', 'name avatar bio location travelStyle ratingAverage ratingCount tripsCompleted')
      .sort({ createdAt: -1 });

    res.json({ requests });
  } catch (error) {
    next(error);
  }
}

export async function getMyRequests(req, res, next) {
  try {
    const myOrganizedTrips = await Trip.find({ creator: req.user._id }).select('_id');
    const organizedIds = myOrganizedTrips.map((t) => t._id);

    const [outgoing, incoming] = await Promise.all([
      JoinRequest.find({ requester: req.user._id })
        .populate({
          path: 'trip',
          select: 'title destination startDate endDate durationDays budgetEstimate coverImage status creator',
          populate: { path: 'creator', select: 'name avatar' },
        })
        .sort({ createdAt: -1 }),
      JoinRequest.find({ trip: { $in: organizedIds }, status: 'pending' })
        .populate('requester', 'name avatar location travelStyle ratingAverage ratingCount')
        .populate('trip', 'title destination startDate maxCompanions members')
        .sort({ createdAt: -1 }),
    ]);

    res.json({
      outgoing,
      incoming,
      incomingPendingCount: incoming.length,
    });
  } catch (error) {
    next(error);
  }
}

export async function respondToRequest(req, res, next) {
  try {
    const { action } = req.body;
    if (!['accept', 'reject'].includes(action)) {
      return res.status(400).json({ message: 'Action must be "accept" or "reject"' });
    }

    const request = await JoinRequest.findById(req.params.requestId).populate('trip');
    if (!request || !request.trip) {
      return res.status(404).json({ message: 'Join request not found' });
    }

    const trip = request.trip;
    if (trip.creator.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Only the trip organizer can respond to requests' });
    }

    if (request.status !== 'pending') {
      return res.status(400).json({ message: `Request is already ${request.status}` });
    }

    if (action === 'accept') {
      if (trip.members.length >= trip.maxCompanions) {
        return res.status(400).json({ message: 'Trip is already at full capacity' });
      }
      if (!trip.members.some((m) => m.toString() === request.requester.toString())) {
        trip.members.push(request.requester);
      }
      if (trip.members.length >= trip.maxCompanions) {
        trip.status = 'full';
      }
      await trip.save();
      request.status = 'accepted';
    } else {
      request.status = 'rejected';
    }

    await request.save();
    const updated = await JoinRequest.findById(request._id).populate(
      'requester',
      'name avatar bio location travelStyle ratingAverage ratingCount'
    );

    res.json({ request: updated, trip });
  } catch (error) {
    next(error);
  }
}

export async function withdrawRequest(req, res, next) {
  try {
    const request = await JoinRequest.findById(req.params.requestId);
    if (!request) {
      return res.status(404).json({ message: 'Join request not found' });
    }

    if (request.requester.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'You can only withdraw your own join request' });
    }

    request.status = 'withdrawn';
    await request.save();

    res.json({ message: 'Join request withdrawn', request });
  } catch (error) {
    next(error);
  }
}
