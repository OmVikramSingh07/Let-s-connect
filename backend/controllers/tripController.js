import Trip from '../models/Trip.js';
import JoinRequest from '../models/JoinRequest.js';
import Message from '../models/Message.js';
import Review from '../models/Review.js';

function buildGroupSizeFilter(groupSizes) {
  const ranges = [];
  for (const bucket of groupSizes) {
    if (bucket === '2') ranges.push({ maxCompanions: 2 });
    else if (bucket === '3-4') ranges.push({ maxCompanions: { $gte: 3, $lte: 4 } });
    else if (bucket === '5+') ranges.push({ maxCompanions: { $gte: 5 } });
  }
  return ranges.length > 0 ? { $or: ranges } : null;
}

export async function getTrips(req, res, next) {
  try {
    const {
      search = '',
      category = '',
      season = '',
      groupSize = '',
      minBudget,
      maxBudget,
      sort = 'popular',
      page = 1,
      limit = 9,
    } = req.query;

    const filter = { status: { $ne: 'cancelled' } };

    if (search.trim()) {
      const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [
        { title: regex },
        { destination: regex },
        { summary: regex },
        { tags: regex },
      ];
    }

    if (category.trim()) {
      filter.category = { $in: category.split(',').map((c) => c.trim()).filter(Boolean) };
    }

    if (season.trim()) {
      filter.season = { $in: season.split(',').map((s) => s.trim()).filter(Boolean) };
    }

    if (groupSize.trim()) {
      const sizeClauses = buildGroupSizeFilter(
        groupSize.split(',').map((g) => g.trim()).filter(Boolean)
      );
      if (sizeClauses) {
        if (filter.$or) {
          filter.$and = [{ $or: filter.$or }, sizeClauses];
          delete filter.$or;
        } else {
          Object.assign(filter, sizeClauses);
        }
      }
    }

    if (minBudget !== undefined && minBudget !== '') {
      filter.budgetEstimate = { ...filter.budgetEstimate, $gte: Number(minBudget) };
    }
    if (maxBudget !== undefined && maxBudget !== '') {
      filter.budgetEstimate = { ...filter.budgetEstimate, $lte: Number(maxBudget) };
    }

    const sortMap = {
      popular: { isNewListing: -1, createdAt: -1 },
      budget_asc: { budgetEstimate: 1 },
      budget_desc: { budgetEstimate: -1 },
      soonest: { startDate: 1 },
      newest: { createdAt: -1 },
    };

    const pageNum = Math.max(1, Number(page) || 1);
    const limitNum = Math.min(24, Math.max(1, Number(limit) || 9));
    const skip = (pageNum - 1) * limitNum;

    const [trips, total, allActiveTrips] = await Promise.all([
      Trip.find(filter)
        .populate('creator', 'name avatar location ratingAverage ratingCount')
        .sort(sortMap[sort] || sortMap.popular)
        .skip(skip)
        .limit(limitNum),
      Trip.countDocuments(filter),
      Trip.find({ status: { $ne: 'cancelled' } }).select('category season maxCompanions'),
    ]);

    const facets = {
      categories: { Backpacking: 0, 'Road trip': 0, Cultural: 0, Trekking: 0 },
      seasons: { '3-season': 0, '4-season': 0, 'All-season': 0 },
      groupSizes: { '2': 0, '3-4': 0, '5+': 0 },
    };

    for (const item of allActiveTrips) {
      if (facets.categories[item.category] !== undefined) facets.categories[item.category] += 1;
      if (facets.seasons[item.season] !== undefined) facets.seasons[item.season] += 1;
      if (item.maxCompanions === 2) facets.groupSizes['2'] += 1;
      else if (item.maxCompanions >= 3 && item.maxCompanions <= 4) facets.groupSizes['3-4'] += 1;
      else if (item.maxCompanions >= 5) facets.groupSizes['5+'] += 1;
    }

    res.json({
      trips,
      total,
      page: pageNum,
      totalPages: Math.max(1, Math.ceil(total / limitNum)),
      facets,
    });
  } catch (error) {
    next(error);
  }
}

export async function getTripById(req, res, next) {
  try {
    const trip = await Trip.findById(req.params.id)
      .populate('creator', 'name avatar bio location travelStyle ratingAverage ratingCount tripsCompleted')
      .populate('members', 'name avatar location travelStyle ratingAverage ratingCount');

    if (!trip) {
      return res.status(404).json({ message: 'Trip not found' });
    }

    let myJoinRequest = null;
    let pendingRequestCount = 0;

    if (req.user) {
      myJoinRequest = await JoinRequest.findOne({
        trip: trip._id,
        requester: req.user._id,
      });

      if (trip.creator._id.toString() === req.user._id.toString()) {
        pendingRequestCount = await JoinRequest.countDocuments({
          trip: trip._id,
          status: 'pending',
        });
      }
    }

    res.json({ trip, myJoinRequest, pendingRequestCount });
  } catch (error) {
    next(error);
  }
}

export async function createTrip(req, res, next) {
  try {
    const {
      title,
      destination,
      summary,
      description,
      coverImage,
      category,
      season,
      startDate,
      endDate,
      budgetEstimate,
      maxCompanions,
      itinerary,
      tags,
    } = req.body;

    const trip = await Trip.create({
      title,
      destination,
      summary,
      description,
      coverImage: coverImage || undefined,
      category,
      season: season || '3-season',
      startDate,
      endDate,
      budgetEstimate: Number(budgetEstimate),
      maxCompanions: Number(maxCompanions),
      creator: req.user._id,
      members: [req.user._id],
      itinerary: Array.isArray(itinerary) ? itinerary : [],
      tags: Array.isArray(tags) ? tags : [],
      isNewListing: true,
    });

    const populated = await Trip.findById(trip._id).populate(
      'creator',
      'name avatar location ratingAverage ratingCount'
    );

    res.status(201).json({ trip: populated });
  } catch (error) {
    next(error);
  }
}

export async function updateTrip(req, res, next) {
  try {
    const trip = await Trip.findById(req.params.id);
    if (!trip) {
      return res.status(404).json({ message: 'Trip not found' });
    }

    if (trip.creator.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Only the trip organizer can edit this trip' });
    }

    const editable = [
      'title',
      'destination',
      'summary',
      'description',
      'coverImage',
      'category',
      'season',
      'startDate',
      'endDate',
      'budgetEstimate',
      'maxCompanions',
      'itinerary',
      'tags',
      'status',
    ];

    for (const field of editable) {
      if (req.body[field] !== undefined) {
        trip[field] = req.body[field];
      }
    }

    await trip.save();
    const updated = await Trip.findById(trip._id)
      .populate('creator', 'name avatar location ratingAverage ratingCount')
      .populate('members', 'name avatar location ratingAverage');

    res.json({ trip: updated });
  } catch (error) {
    next(error);
  }
}

export async function deleteTrip(req, res, next) {
  try {
    const trip = await Trip.findById(req.params.id);
    if (!trip) {
      return res.status(404).json({ message: 'Trip not found' });
    }

    if (trip.creator.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Only the trip organizer can delete this trip' });
    }

    await Promise.all([
      JoinRequest.deleteMany({ trip: trip._id }),
      Message.deleteMany({ trip: trip._id }),
      Review.deleteMany({ trip: trip._id }),
      trip.deleteOne(),
    ]);

    res.json({ message: 'Trip deleted successfully' });
  } catch (error) {
    next(error);
  }
}

export async function getMyTrips(req, res, next) {
  try {
    const [organized, joined] = await Promise.all([
      Trip.find({ creator: req.user._id })
        .populate('creator', 'name avatar ratingAverage')
        .populate('members', 'name avatar')
        .sort({ startDate: 1 }),
      Trip.find({
        members: req.user._id,
        creator: { $ne: req.user._id },
      })
        .populate('creator', 'name avatar ratingAverage')
        .populate('members', 'name avatar')
        .sort({ startDate: 1 }),
    ]);

    res.json({ organized, joined });
  } catch (error) {
    next(error);
  }
}

function isPrivateHostname(hostname) {
  const lower = hostname.toLowerCase();
  if (lower === 'localhost' || lower === '::1' || lower.endsWith('.local')) return true;
  if (/^(127\.|10\.|192\.168\.|169\.254\.|0\.)/.test(lower)) return true;
  if (/^172\.(1[6-9]|2\d|3[01])\./.test(lower)) return true;
  return false;
}

function extractMetaImage(html, baseUrl) {
  const patterns = [
    /<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']/i,
    /<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:image["']/i,
    /<meta[^>]+name=["']twitter:image["'][^>]+content=["']([^"']+)["']/i,
    /<meta[^>]+content=["']([^"']+)["'][^>]+name=["']twitter:image["']/i,
  ];
  for (const regex of patterns) {
    const match = html.match(regex);
    if (match?.[1]) {
      return new URL(match[1].trim(), baseUrl).href;
    }
  }
  return null;
}

export async function resolveImageFromUrl(req, res, next) {
  try {
    const rawUrl = (req.query.url || '').trim();
    if (!rawUrl) {
      return res.status(400).json({ message: 'URL is required' });
    }

    let parsed;
    try {
      parsed = new URL(rawUrl);
    } catch {
      return res.status(400).json({ message: 'Invalid URL' });
    }

    if (!['http:', 'https:'].includes(parsed.protocol) || isPrivateHostname(parsed.hostname)) {
      return res.status(400).json({ message: 'Unsupported URL host' });
    }

    const response = await fetch(parsed.href, {
      headers: { 'User-Agent': 'Mozilla/5.0 (compatible; LetsConnect/1.0)' },
      signal: AbortSignal.timeout(5000),
    });

    if (!response.ok) {
      return res.status(422).json({ message: 'Could not reach that webpage' });
    }

    const contentType = response.headers.get('content-type') || '';
    if (contentType.startsWith('image/')) {
      return res.json({ imageUrl: response.url || parsed.href });
    }

    if (contentType.includes('text/html')) {
      const html = await response.text();
      const imageUrl = extractMetaImage(html, response.url || parsed.href);
      if (imageUrl) {
        return res.json({ imageUrl });
      }
    }

    return res.status(404).json({ message: 'No preview image found on that page' });
  } catch {
    return res.status(422).json({ message: 'Could not resolve image from that link' });
  }
}
