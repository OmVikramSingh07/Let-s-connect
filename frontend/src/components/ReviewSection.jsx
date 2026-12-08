import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiRequest } from '../lib/api.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function ReviewSection({ trip, isMember }) {
  const { user } = useAuth();
  const [reviews, setReviews] = useState([]);
  const [revieweeId, setRevieweeId] = useState('');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState('');

  const otherMembers = (trip.members || []).filter((m) => m._id !== user?._id);

  useEffect(() => {
    if (otherMembers.length > 0 && !revieweeId) {
      setRevieweeId(otherMembers[0]._id);
    }
  }, [otherMembers, revieweeId]);

  useEffect(() => {
    async function loadReviews() {
      try {
        const data = await apiRequest(`/reviews/trip/${trip._id}`);
        setReviews(data.reviews || []);
      } catch {
        // ignore
      }
    }
    loadReviews();
  }, [trip._id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!revieweeId) return;
    setSubmitting(true);
    setFeedback('');

    try {
      const data = await apiRequest('/reviews', {
        method: 'POST',
        body: JSON.stringify({
          tripId: trip._id,
          revieweeId,
          rating: Number(rating),
          comment,
        }),
      });
      setReviews((prev) => [data.review, ...prev]);
      setComment('');
      setFeedback('Review published. Thank you for helping keep the community trustworthy.');
    } catch (err) {
      setFeedback(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      aria-labelledby="reviews-heading"
      className="border-t border-gray-200 pt-8 dark:border-zinc-800"
    >
      <h2 id="reviews-heading" className="text-lg font-semibold text-gray-900 dark:text-zinc-100">
        Co-traveler reviews
      </h2>
      <p className="mt-1 text-sm text-gray-600 dark:text-zinc-400">
        Reviews can only be shared between confirmed companions on the same trip.
      </p>

      {isMember && otherMembers.length > 0 && (
        <form
          onSubmit={handleSubmit}
          className="mt-5 space-y-4 rounded-lg border border-gray-200 bg-gray-50 p-4 dark:border-zinc-800 dark:bg-zinc-900"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="reviewee"
                className="block text-xs font-medium text-gray-700 dark:text-zinc-300"
              >
                Co-traveler
              </label>
              <select
                id="reviewee"
                value={revieweeId}
                onChange={(e) => setRevieweeId(e.target.value)}
                className="mt-1 w-full rounded-md border-gray-300 text-sm focus:border-emerald-600 focus:ring-emerald-600 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
              >
                {otherMembers.map((m) => (
                  <option key={m._id} value={m._id}>
                    {m.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="rating"
                className="block text-xs font-medium text-gray-700 dark:text-zinc-300"
              >
                Rating
              </label>
              <select
                id="rating"
                value={rating}
                onChange={(e) => setRating(e.target.value)}
                className="mt-1 w-full rounded-md border-gray-300 text-sm focus:border-emerald-600 focus:ring-emerald-600 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
              >
                <option value="5">5 — Great companion</option>
                <option value="4">4 — Good experience</option>
                <option value="3">3 — Okay</option>
                <option value="2">2 — Challenging</option>
                <option value="1">1 — Would not recommend</option>
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="review-comment"
              className="block text-xs font-medium text-gray-700 dark:text-zinc-300"
            >
              Notes for future travelers
            </label>
            <textarea
              id="review-comment"
              rows={2}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="How was communicating, splitting expenses, and pacing on the road?"
              className="mt-1 w-full rounded-md border-gray-300 text-sm focus:border-emerald-600 focus:ring-emerald-600 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:placeholder:text-zinc-500"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="submit"
              disabled={submitting}
              className="rounded-md bg-emerald-700 px-4 py-2 text-sm font-medium text-white transition hover:bg-emerald-800 disabled:opacity-50"
            >
              {submitting ? 'Submitting...' : 'Post review'}
            </button>
            {feedback && (
              <p className="text-xs text-gray-700 dark:text-zinc-300">{feedback}</p>
            )}
          </div>
        </form>
      )}

      <div className="mt-6 space-y-4">
        {reviews.length === 0 ? (
          <p className="text-sm text-gray-500 dark:text-zinc-400">
            No reviews posted for this trip yet.
          </p>
        ) : (
          reviews.map((rev) => (
            <article
              key={rev._id}
              className="rounded-lg border border-gray-200 p-4 dark:border-zinc-800 dark:bg-zinc-900/40"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="text-sm">
                  <Link
                    to={`/travelers/${rev.reviewer?._id}`}
                    className="font-medium text-gray-900 hover:underline dark:text-zinc-100"
                  >
                    {rev.reviewer?.name}
                  </Link>
                  <span className="text-gray-500 dark:text-zinc-400"> reviewed </span>
                  <Link
                    to={`/travelers/${rev.reviewee?._id}`}
                    className="font-medium text-gray-900 hover:underline dark:text-zinc-100"
                  >
                    {rev.reviewee?.name}
                  </Link>
                </div>
                <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-medium text-gray-900 dark:bg-amber-400/20 dark:text-amber-300">
                  ★ {rev.rating}
                </span>
              </div>
              {rev.comment && (
                <p className="mt-2 text-sm text-gray-600 dark:text-zinc-300">{rev.comment}</p>
              )}
            </article>
          ))
        )}
      </div>
    </section>
  );
}
