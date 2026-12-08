import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import Trip from '../models/Trip.js';
import User from '../models/User.js';
import JoinRequest from '../models/JoinRequest.js';
import Review from '../models/Review.js';
import { signToken, verifyToken } from '../middleware/auth.js';

describe('Let\'s Connect Core Models & Auth', () => {
  it('signs and verifies JWT tokens cleanly', () => {
    const userId = new mongoose.Types.ObjectId().toString();
    const token = signToken(userId);
    const decoded = verifyToken(token);
    assert.equal(decoded.id, userId);
  });

  it('computes trip durationDays and sets creator as initial member on validation', async () => {
    const creatorId = new mongoose.Types.ObjectId();
    const trip = new Trip({
      title: 'Zanskar River Walk',
      destination: 'Padum, Ladakh',
      summary: 'Five days across mountain villages.',
      description: 'Detailed itinerary with shared camps and local guides.',
      category: 'Trekking',
      startDate: new Date('2027-06-10'),
      endDate: new Date('2027-06-14'),
      budgetEstimate: 450,
      maxCompanions: 4,
      creator: creatorId,
    });

    await trip.validate();
    assert.equal(trip.durationDays, 5);
    assert.equal(trip.members.length, 1);
    assert.equal(trip.members[0].toString(), creatorId.toString());
    assert.equal(trip.status, 'open');
  });

  it('rejects trips whose endDate is before startDate', async () => {
    const trip = new Trip({
      title: 'Invalid Dates Trip',
      destination: 'Nowhere',
      summary: 'Testing date check.',
      description: 'Should fail validation.',
      category: 'Road trip',
      startDate: new Date('2027-06-14'),
      endDate: new Date('2027-06-10'),
      budgetEstimate: 100,
      maxCompanions: 2,
      creator: new mongoose.Types.ObjectId(),
    });

    await assert.rejects(() => trip.validate(), /End date must be on or after start date/);
  });

  it('marks trip status full when members reach maxCompanions', async () => {
    const u1 = new mongoose.Types.ObjectId();
    const u2 = new mongoose.Types.ObjectId();
    const trip = new Trip({
      title: 'Pair Coastal Ride',
      destination: 'Varkala, Kerala',
      summary: 'Two-person coastal trip.',
      description: 'Surfing and cliffside cafes.',
      category: 'Road trip',
      startDate: new Date('2027-07-01'),
      endDate: new Date('2027-07-03'),
      budgetEstimate: 180,
      maxCompanions: 2,
      creator: u1,
      members: [u1, u2],
    });

    await trip.validate();
    assert.equal(trip.status, 'full');
  });

  it('enforces unique compound indexes on JoinRequest and Review schemas', () => {
    const joinIndexes = JoinRequest.schema.indexes();
    const hasUniqueJoinIndex = joinIndexes.some(
      ([fields, opts]) => fields.trip === 1 && fields.requester === 1 && opts.unique === true
    );
    assert.equal(hasUniqueJoinIndex, true);

    const reviewIndexes = Review.schema.indexes();
    const hasUniqueReviewIndex = reviewIndexes.some(
      ([fields, opts]) =>
        fields.trip === 1 && fields.reviewer === 1 && fields.reviewee === 1 && opts.unique === true
    );
    assert.equal(hasUniqueReviewIndex, true);

    const userEmailIndex = User.schema.path('email').options.unique;
    assert.equal(userEmailIndex, true);
  });
});
