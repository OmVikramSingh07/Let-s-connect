import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { apiRequest } from '../lib/api.js';
import { formatINR, formatSeasonLabel } from '../lib/format.js';
import { useAuth } from '../context/AuthContext.jsx';
import ChatBox from '../components/ChatBox.jsx';
import ReviewSection from '../components/ReviewSection.jsx';

function formatRange(start, end) {
  if (!start || !end) return '';
  const opts = { month: 'short', day: 'numeric', year: 'numeric' };
  return `${new Date(start).toLocaleDateString('en-US', opts)} – ${new Date(
    end
  ).toLocaleDateString('en-US', opts)}`;
}

export default function TripDetailPage() {
  const { id } = useParams();
  const { user, refreshInboxCount } = useAuth();
  const navigate = useNavigate();

  const [trip, setTrip] = useState(null);
  const [myRequest, setMyRequest] = useState(null);
  const [incomingRequests, setIncomingRequests] = useState([]);
  const [introMessage, setIntroMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionMsg, setActionMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadTrip = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await apiRequest(`/trips/${id}`);
      setTrip(data.trip);
      setMyRequest(data.myJoinRequest || null);

      if (user && data.trip?.creator?._id === user._id) {
        const reqData = await apiRequest(`/requests/trip/${id}`);
        setIncomingRequests(reqData.requests || []);
      } else {
        setIncomingRequests([]);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [id, user]);

  useEffect(() => {
    loadTrip();
  }, [loadTrip]);

  const isCreator = Boolean(user && trip?.creator?._id === user._id);
  const isMember = Boolean(
    user && trip?.members?.some((member) => member._id === user._id)
  );
  const spotsLeft = trip
    ? Math.max(0, trip.maxCompanions - (trip.members?.length || 1))
    : 0;

  const handleJoinRequest = async (e) => {
    e.preventDefault();
    if (!user) {
      navigate('/login');
      return;
    }
    setSubmitting(true);
    setActionMsg('');
    try {
      const data = await apiRequest(`/requests/trip/${id}`, {
        method: 'POST',
        body: JSON.stringify({ message: introMessage }),
      });
      setMyRequest(data.request);
      setIntroMessage('');
      setActionMsg('Request sent! The organizer will review it shortly.');
    } catch (err) {
      setActionMsg(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleWithdraw = async () => {
    if (!myRequest) return;
    setSubmitting(true);
    try {
      const data = await apiRequest(`/requests/${myRequest._id}`, {
        method: 'DELETE',
      });
      setMyRequest(data.request);
      setActionMsg('Join request withdrawn.');
    } catch (err) {
      setActionMsg(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleRespond = async (requestId, action) => {
    try {
      await apiRequest(`/requests/${requestId}`, {
        method: 'PATCH',
        body: JSON.stringify({ action }),
      });
      await Promise.all([loadTrip(), refreshInboxCount()]);
    } catch (err) {
      setActionMsg(err.message);
    }
  };

  const handleDeleteTrip = async () => {
    if (!window.confirm('Delete this trip itinerary permanently?')) return;
    try {
      await apiRequest(`/trips/${id}`, { method: 'DELETE' });
      navigate('/my-trips');
    } catch (err) {
      setActionMsg(err.message);
    }
  };

  if (loading) {
    return (
      <main id="main-content" className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="animate-pulse space-y-6">
          <div className="h-4 w-48 rounded bg-gray-100 dark:bg-zinc-900" />
          <div className="grid gap-8 lg:grid-cols-3">
            <div className="aspect-[4/3] rounded-lg bg-gray-100 lg:col-span-2 dark:bg-zinc-900" />
            <div className="h-72 rounded-lg bg-gray-100 dark:bg-zinc-900" />
          </div>
        </div>
      </main>
    );
  }

  if (error || !trip) {
    return (
      <main id="main-content" className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h1 className="text-xl font-semibold text-gray-900 dark:text-zinc-100">
          Trip unavailable
        </h1>
        <p className="mt-2 text-sm text-gray-600 dark:text-zinc-400">
          {error || 'This trip could not be found.'}
        </p>
        <Link
          to="/"
          className="mt-6 inline-block rounded-md bg-emerald-700 px-4 py-2 text-sm font-medium text-white"
        >
          Back to upcoming trips
        </Link>
      </main>
    );
  }

  return (
    <main id="main-content" className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <nav aria-label="Breadcrumb">
        <ol className="flex items-center gap-1 text-xs text-gray-500 dark:text-zinc-400">
          <li>
            <Link to="/" className="hover:text-gray-800 dark:hover:text-zinc-200">
              Home
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li>
            <Link to="/" className="hover:text-gray-800 dark:hover:text-zinc-200">
              Trips
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li aria-current="page" className="text-gray-800 dark:text-zinc-200">
            {trip.destination}
          </li>
        </ol>
      </nav>

      <div className="mt-6 grid gap-10 lg:grid-cols-3 lg:items-start">
        <div className="space-y-8 lg:col-span-2">
          <div className="overflow-hidden rounded-lg bg-gray-100 dark:bg-zinc-900">
            <img
              src={
                trip.coverImage ||
                'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/49/1000_Year_loop.jpg/1280px-1000_Year_loop.jpg'
              }
              onError={(e) => {
                const fallback =
                  'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/49/1000_Year_loop.jpg/1280px-1000_Year_loop.jpg';
                if (e.currentTarget.src !== fallback) e.currentTarget.src = fallback;
              }}
              alt={`${trip.title} — ${trip.destination}`}
              className="aspect-[16/10] w-full object-cover"
            />
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-gray-600 dark:text-zinc-400">
              <span className="rounded-full border border-gray-200 bg-gray-50 px-2.5 py-0.5 font-medium text-gray-800 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200">
                {trip.category}
              </span>
              <span className="rounded-full border border-gray-200 bg-gray-50 px-2.5 py-0.5 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300">
                {formatSeasonLabel(trip.season)}
              </span>
              <span>&middot;</span>
              <span>{trip.durationDays} days</span>
              <span>&middot;</span>
              <span>{formatRange(trip.startDate, trip.endDate)}</span>
            </div>

            <h1 className="mt-3 text-2xl font-semibold text-gray-900 sm:text-3xl dark:text-zinc-100">
              {trip.title}
            </h1>
            <p className="mt-1 text-sm font-medium text-emerald-700 dark:text-emerald-400">
              {trip.destination}
            </p>
            <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-gray-700 dark:text-zinc-300">
              {trip.description}
            </p>

            {trip.tags?.length > 0 && (
              <ul className="mt-4 flex flex-wrap gap-2">
                {trip.tags.map((tag) => (
                  <li
                    key={tag}
                    className="rounded-md bg-gray-100 px-2.5 py-1 text-xs text-gray-600 dark:bg-zinc-900 dark:text-zinc-400"
                  >
                    #{tag}
                  </li>
                ))}
              </ul>
            )}
          </div>

          {trip.itinerary?.length > 0 && (
            <section
              aria-labelledby="itinerary-heading"
              className="border-t border-gray-200 pt-8 dark:border-zinc-800"
            >
              <h2
                id="itinerary-heading"
                className="text-lg font-semibold text-gray-900 dark:text-zinc-100"
              >
                Planned itinerary
              </h2>
              <ol className="mt-4 space-y-4">
                {trip.itinerary.map((step) => (
                  <li
                    key={step.day}
                    className="flex gap-4 rounded-lg border border-gray-200 p-4 dark:border-zinc-800 dark:bg-zinc-900/40"
                  >
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-xs font-semibold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                      D{step.day}
                    </span>
                    <div>
                      <h3 className="text-sm font-medium text-gray-900 dark:text-zinc-100">
                        {step.title}
                      </h3>
                      {step.details && (
                        <p className="mt-1 text-sm text-gray-600 dark:text-zinc-400">
                          {step.details}
                        </p>
                      )}
                    </div>
                  </li>
                ))}
              </ol>
            </section>
          )}

          {isMember ? (
            <section className="border-t border-gray-200 pt-8 dark:border-zinc-800">
              <ChatBox tripId={trip._id} />
            </section>
          ) : (
            <section className="rounded-lg border border-gray-200 bg-gray-50 p-6 dark:border-zinc-800 dark:bg-zinc-900">
              <h2 className="text-sm font-semibold text-gray-900 dark:text-zinc-100">
                Group chat is members-only
              </h2>
              <p className="mt-1 text-sm text-gray-600 dark:text-zinc-400">
                Once the organizer accepts your join request, the real-time trip group chat unlocks
                automatically so you can coordinate logistics.
              </p>
            </section>
          )}

          <ReviewSection trip={trip} isMember={isMember} />
        </div>

        <aside className="space-y-6">
          <div className="rounded-lg border border-gray-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
            <div className="flex items-baseline justify-between">
              <div>
                <p className="text-xs text-gray-500 dark:text-zinc-400">Est. shared cost</p>
                <p className="text-2xl font-semibold text-gray-900 dark:text-zinc-100">
                  {formatINR(trip.budgetEstimate)}
                </p>
              </div>
              <span
                className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                  spotsLeft === 0
                    ? 'bg-gray-900 text-white dark:bg-zinc-950'
                    : spotsLeft <= 2
                    ? 'bg-amber-400 text-gray-900'
                    : 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                }`}
              >
                {spotsLeft === 0
                  ? 'Group full'
                  : `${spotsLeft} ${spotsLeft === 1 ? 'spot' : 'spots'} left`}
              </span>
            </div>

            <dl className="mt-5 space-y-2 border-t border-gray-100 pt-4 text-sm dark:border-zinc-800">
              <div className="flex justify-between">
                <dt className="text-gray-500 dark:text-zinc-400">Group capacity</dt>
                <dd className="font-medium text-gray-900 dark:text-zinc-100">
                  {trip.members?.length || 1} / {trip.maxCompanions} travelers
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-gray-500 dark:text-zinc-400">Departure</dt>
                <dd className="font-medium text-gray-900 dark:text-zinc-100">
                  {new Date(trip.startDate).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                  })}
                </dd>
              </div>
            </dl>

            <div className="mt-6 border-t border-gray-100 pt-5 dark:border-zinc-800">
              {isCreator ? (
                <div className="space-y-3">
                  <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                    You are organizing this trip
                  </p>
                  <button
                    type="button"
                    onClick={handleDeleteTrip}
                    className="w-full rounded-md border border-red-200 px-4 py-2 text-sm font-medium text-red-700 transition hover:bg-red-50 dark:border-red-900/60 dark:text-red-400 dark:hover:bg-red-950/40"
                  >
                    Delete trip listing
                  </button>
                </div>
              ) : isMember ? (
                <div className="rounded-md bg-emerald-50 p-3 text-sm text-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-200">
                  You&apos;re a confirmed companion on this trip. Use the group chat below to plan
                  with everyone.
                </div>
              ) : myRequest && myRequest.status !== 'withdrawn' ? (
                <div className="space-y-3">
                  <div className="rounded-md border border-gray-200 bg-gray-50 p-3 text-sm dark:border-zinc-800 dark:bg-zinc-950">
                    <p className="font-medium text-gray-900 dark:text-zinc-100">
                      Request status:{' '}
                      <span className="capitalize text-emerald-700 dark:text-emerald-400">
                        {myRequest.status}
                      </span>
                    </p>
                    {myRequest.message && (
                      <p className="mt-1 text-xs text-gray-600 dark:text-zinc-400">
                        &ldquo;{myRequest.message}&rdquo;
                      </p>
                    )}
                  </div>
                  {myRequest.status === 'pending' && (
                    <button
                      type="button"
                      disabled={submitting}
                      onClick={handleWithdraw}
                      className="w-full rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800"
                    >
                      Withdraw request
                    </button>
                  )}
                </div>
              ) : spotsLeft === 0 ? (
                <p className="text-sm text-gray-600 dark:text-zinc-400">
                  This group is currently full. Check back later or explore similar routes.
                </p>
              ) : (
                <form onSubmit={handleJoinRequest} className="space-y-3">
                  <label
                    htmlFor="join-intro"
                    className="block text-xs font-medium text-gray-700 dark:text-zinc-300"
                  >
                    Introduce yourself to {trip.creator?.name?.split(' ')[0]}
                  </label>
                  <textarea
                    id="join-intro"
                    rows={3}
                    value={introMessage}
                    onChange={(e) => setIntroMessage(e.target.value)}
                    placeholder="Share your travel pace, experience, or why this route caught your eye..."
                    className="w-full rounded-md border-gray-300 text-sm focus:border-emerald-600 focus:ring-emerald-600 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:placeholder:text-zinc-500"
                  />
                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full rounded-md bg-emerald-700 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-emerald-800 disabled:opacity-50"
                  >
                    {submitting
                      ? 'Sending...'
                      : user
                      ? 'Request to join trip'
                      : 'Sign in to request'}
                  </button>
                </form>
              )}

              {actionMsg && (
                <p className="mt-3 text-xs text-gray-700 dark:text-zinc-300">{actionMsg}</p>
              )}
            </div>
          </div>

          <div className="rounded-lg border border-gray-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
            <h2 className="text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-zinc-400">
              Organizer
            </h2>
            <div className="mt-3 flex items-center gap-3">
              {trip.creator?.avatar ? (
                <img
                  src={trip.creator.avatar}
                  alt={trip.creator.name}
                  className="size-11 rounded-full object-cover bg-gray-100 dark:bg-zinc-800"
                />
              ) : (
                <div className="flex size-11 items-center justify-center rounded-full bg-emerald-700 text-sm font-semibold text-white">
                  {trip.creator?.name?.charAt(0)?.toUpperCase() || 'T'}
                </div>
              )}
              <div>
                <Link
                  to={`/travelers/${trip.creator?._id}`}
                  className="text-sm font-semibold text-gray-900 hover:underline dark:text-zinc-100"
                >
                  {trip.creator?.name}
                </Link>
                <p className="text-xs text-gray-500 dark:text-zinc-400">
                  {trip.creator?.location || 'Traveler'}
                  {trip.creator?.ratingAverage > 0
                    ? ` · ★ ${trip.creator.ratingAverage} (${trip.creator.ratingCount})`
                    : ''}
                </p>
              </div>
            </div>
            {trip.creator?.bio && (
              <p className="mt-3 text-sm text-gray-600 dark:text-zinc-400">{trip.creator.bio}</p>
            )}
          </div>

          <div className="rounded-lg border border-gray-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
            <h2 className="text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-zinc-400">
              Confirmed companions ({trip.members?.length || 1})
            </h2>
            <ul className="mt-3 space-y-2.5">
              {(trip.members || []).map((member) => (
                <li key={member._id} className="flex items-center justify-between text-sm">
                  <Link
                    to={`/travelers/${member._id}`}
                    className="flex items-center gap-2.5 font-medium text-gray-800 hover:text-emerald-700 dark:text-zinc-200 dark:hover:text-emerald-400"
                  >
                    {member.avatar ? (
                      <img
                        src={member.avatar}
                        alt={member.name}
                        className="size-7 rounded-full object-cover bg-gray-100 dark:bg-zinc-800"
                      />
                    ) : (
                      <span className="flex size-7 items-center justify-center rounded-full bg-gray-100 text-xs font-semibold text-gray-700 dark:bg-zinc-800 dark:text-zinc-200">
                        {member.name?.charAt(0)?.toUpperCase()}
                      </span>
                    )}
                    <span>{member.name}</span>
                  </Link>
                  {member._id === trip.creator?._id && (
                    <span className="text-xs text-gray-500 dark:text-zinc-400">Host</span>
                  )}
                </li>
              ))}
            </ul>
          </div>

          {isCreator && (
            <div className="rounded-lg border border-gray-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
              <h2 className="text-sm font-semibold text-gray-900 dark:text-zinc-100">
                Incoming join requests (
                {incomingRequests.filter((r) => r.status === 'pending').length})
              </h2>
              {incomingRequests.length === 0 ? (
                <p className="mt-2 text-xs text-gray-500 dark:text-zinc-400">No requests yet.</p>
              ) : (
                <ul className="mt-4 space-y-4">
                  {incomingRequests.map((req) => (
                    <li
                      key={req._id}
                      className="border-t border-gray-100 pt-3 first:border-t-0 first:pt-0 dark:border-zinc-800"
                    >
                      <div className="flex items-center justify-between">
                        <Link
                          to={`/travelers/${req.requester?._id}`}
                          className="text-sm font-medium text-gray-900 hover:underline dark:text-zinc-100"
                        >
                          {req.requester?.name}
                        </Link>
                        <span className="text-xs capitalize text-gray-500 dark:text-zinc-400">
                          {req.status}
                        </span>
                      </div>
                      {req.message && (
                        <p className="mt-1 text-xs text-gray-600 dark:text-zinc-400">
                          {req.message}
                        </p>
                      )}
                      {req.status === 'pending' && (
                        <div className="mt-2.5 flex gap-2">
                          <button
                            type="button"
                            onClick={() => handleRespond(req._id, 'accept')}
                            className="rounded-md bg-emerald-700 px-3 py-1 text-xs font-medium text-white hover:bg-emerald-800"
                          >
                            Accept
                          </button>
                          <button
                            type="button"
                            onClick={() => handleRespond(req._id, 'reject')}
                            className="rounded-md border border-gray-300 px-3 py-1 text-xs font-medium text-gray-700 hover:bg-gray-50 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800"
                          >
                            Decline
                          </button>
                        </div>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </aside>
      </div>
    </main>
  );
}
