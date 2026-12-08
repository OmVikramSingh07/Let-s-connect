import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiRequest } from '../lib/api.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function MyTripsPage() {
  const { user, refreshInboxCount } = useAuth();
  const [organized, setOrganized] = useState([]);
  const [joined, setJoined] = useState([]);
  const [incoming, setIncoming] = useState([]);
  const [outgoing, setOutgoing] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadDashboard = useCallback(async () => {
    if (!user) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError('');
    try {
      const [tripsData, reqData] = await Promise.all([
        apiRequest('/trips/mine'),
        apiRequest('/requests/mine'),
      ]);
      setOrganized(tripsData.organized || []);
      setJoined(tripsData.joined || []);
      setIncoming(reqData.incoming || []);
      setOutgoing(reqData.outgoing || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const handleRespond = async (requestId, action) => {
    try {
      await apiRequest(`/requests/${requestId}`, {
        method: 'PATCH',
        body: JSON.stringify({ action }),
      });
      await Promise.all([loadDashboard(), refreshInboxCount()]);
    } catch (err) {
      setError(err.message);
    }
  };

  if (!user) {
    return (
      <main id="main-content" className="mx-auto max-w-2xl px-4 py-16 text-center">
        <h1 className="text-2xl font-semibold text-gray-900 dark:text-zinc-100">
          Your trips &amp; requests
        </h1>
        <p className="mt-2 text-sm text-gray-600 dark:text-zinc-400">
          Sign in to manage itineraries you organize, trips you joined, and incoming requests.
        </p>
        <Link
          to="/login"
          className="mt-6 inline-block rounded-md bg-emerald-700 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-800"
        >
          Sign in
        </Link>
      </main>
    );
  }

  return (
    <main id="main-content" className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900 sm:text-3xl dark:text-zinc-100">
            My trips &amp; requests
          </h1>
          <p className="mt-1 text-sm text-gray-600 dark:text-zinc-400">
            Track companions, respond to join requests, and jump straight into group chats.
          </p>
        </div>
        <Link
          to="/create"
          className="rounded-md bg-emerald-700 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-800"
        >
          + Plan a trip
        </Link>
      </div>

      {error && (
        <div className="mt-6 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300">
          {error}
        </div>
      )}

      {loading ? (
        <p className="mt-8 text-sm text-gray-500 dark:text-zinc-400">Loading your trips...</p>
      ) : (
        <div className="mt-8 space-y-12">
          <section aria-labelledby="incoming-heading">
            <h2
              id="incoming-heading"
              className="text-lg font-semibold text-gray-900 dark:text-zinc-100"
            >
              Pending requests to join your trips ({incoming.length})
            </h2>
            {incoming.length === 0 ? (
              <p className="mt-2 text-sm text-gray-500 dark:text-zinc-400">
                No pending requests waiting on your review.
              </p>
            ) : (
              <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {incoming.map((req) => (
                  <article
                    key={req._id}
                    className="rounded-lg border border-gray-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <Link
                          to={`/travelers/${req.requester?._id}`}
                          className="text-sm font-semibold text-gray-900 hover:underline dark:text-zinc-100"
                        >
                          {req.requester?.name}
                        </Link>
                        <p className="text-xs text-gray-500 dark:text-zinc-400">
                          {req.requester?.location || 'Traveler'}
                          {req.requester?.ratingAverage > 0
                            ? ` · ★ ${req.requester.ratingAverage}`
                            : ''}
                        </p>
                      </div>
                      <Link
                        to={`/trips/${req.trip?._id}`}
                        className="text-xs font-medium text-emerald-700 hover:underline dark:text-emerald-400"
                      >
                        {req.trip?.title}
                      </Link>
                    </div>
                    {req.message && (
                      <p className="mt-3 text-sm text-gray-600 dark:text-zinc-300">
                        &ldquo;{req.message}&rdquo;
                      </p>
                    )}
                    <div className="mt-4 flex gap-2">
                      <button
                        type="button"
                        onClick={() => handleRespond(req._id, 'accept')}
                        className="flex-1 rounded-md bg-emerald-700 px-3 py-1.5 text-xs font-medium text-white hover:bg-emerald-800"
                      >
                        Accept
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRespond(req._id, 'reject')}
                        className="flex-1 rounded-md border border-gray-300 px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800"
                      >
                        Decline
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>

          <section
            aria-labelledby="organized-heading"
            className="border-t border-gray-200 pt-8 dark:border-zinc-800"
          >
            <h2
              id="organized-heading"
              className="text-lg font-semibold text-gray-900 dark:text-zinc-100"
            >
              Trips you organize ({organized.length})
            </h2>
            {organized.length === 0 ? (
              <p className="mt-2 text-sm text-gray-500 dark:text-zinc-400">
                You haven&apos;t published an itinerary yet.
              </p>
            ) : (
              <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {organized.map((trip) => (
                  <Link
                    key={trip._id}
                    to={`/trips/${trip._id}`}
                    className="flex items-center gap-4 rounded-lg border border-gray-200 p-3 transition hover:border-gray-300 dark:border-zinc-800 dark:bg-zinc-900/50 dark:hover:border-zinc-700"
                  >
                    <img
                      src={trip.coverImage}
                      alt={trip.title}
                      className="size-16 shrink-0 rounded-md object-cover bg-gray-100 dark:bg-zinc-800"
                    />
                    <div className="min-w-0">
                      <h3 className="truncate text-sm font-medium text-gray-900 dark:text-zinc-100">
                        {trip.title}
                      </h3>
                      <p className="text-xs text-gray-500 dark:text-zinc-400">
                        {trip.destination}
                      </p>
                      <p className="mt-1 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                        {trip.members?.length}/{trip.maxCompanions} travelers &middot; {trip.status}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </section>

          <section
            aria-labelledby="joined-heading"
            className="border-t border-gray-200 pt-8 dark:border-zinc-800"
          >
            <h2
              id="joined-heading"
              className="text-lg font-semibold text-gray-900 dark:text-zinc-100"
            >
              Trips you joined ({joined.length})
            </h2>
            {joined.length === 0 ? (
              <p className="mt-2 text-sm text-gray-500 dark:text-zinc-400">
                You haven&apos;t joined any other trips yet.
              </p>
            ) : (
              <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {joined.map((trip) => (
                  <Link
                    key={trip._id}
                    to={`/trips/${trip._id}`}
                    className="flex items-center gap-4 rounded-lg border border-gray-200 p-3 transition hover:border-gray-300 dark:border-zinc-800 dark:bg-zinc-900/50 dark:hover:border-zinc-700"
                  >
                    <img
                      src={trip.coverImage}
                      alt={trip.title}
                      className="size-16 shrink-0 rounded-md object-cover bg-gray-100 dark:bg-zinc-800"
                    />
                    <div className="min-w-0">
                      <h3 className="truncate text-sm font-medium text-gray-900 dark:text-zinc-100">
                        {trip.title}
                      </h3>
                      <p className="text-xs text-gray-500 dark:text-zinc-400">
                        Host: {trip.creator?.name}
                      </p>
                      <p className="mt-1 text-xs text-emerald-700 dark:text-emerald-400">
                        Open group chat &rarr;
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </section>

          <section
            aria-labelledby="outgoing-heading"
            className="border-t border-gray-200 pt-8 dark:border-zinc-800"
          >
            <h2
              id="outgoing-heading"
              className="text-lg font-semibold text-gray-900 dark:text-zinc-100"
            >
              Requests you sent ({outgoing.length})
            </h2>
            {outgoing.length === 0 ? (
              <p className="mt-2 text-sm text-gray-500 dark:text-zinc-400">
                No sent requests yet.
              </p>
            ) : (
              <ul className="mt-4 divide-y divide-gray-100 rounded-lg border border-gray-200 dark:divide-zinc-800 dark:border-zinc-800">
                {outgoing.map((req) => (
                  <li key={req._id} className="flex items-center justify-between gap-4 p-4">
                    <div>
                      <Link
                        to={`/trips/${req.trip?._id}`}
                        className="text-sm font-medium text-gray-900 hover:underline dark:text-zinc-100"
                      >
                        {req.trip?.title || 'Trip'}
                      </Link>
                      <p className="text-xs text-gray-500 dark:text-zinc-400">
                        {req.trip?.destination} &middot; Host: {req.trip?.creator?.name}
                      </p>
                    </div>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${
                        req.status === 'accepted'
                          ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                          : req.status === 'rejected'
                          ? 'bg-red-50 text-red-700 dark:bg-red-950/60 dark:text-red-300'
                          : 'bg-gray-100 text-gray-700 dark:bg-zinc-800 dark:text-zinc-300'
                      }`}
                    >
                      {req.status}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      )}
    </main>
  );
}
