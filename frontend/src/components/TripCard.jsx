import { Link } from 'react-router-dom';
import { formatINR } from '../lib/format.js';

function formatShortDate(dateStr) {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

const FALLBACK_TRIP_IMAGE =
  'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/49/1000_Year_loop.jpg/1280px-1000_Year_loop.jpg';

export default function TripCard({ trip }) {
  const memberCount = trip.members?.length || 1;
  const spotsLeft = Math.max(0, (trip.maxCompanions || 2) - memberCount);

  let badge = null;
  if (spotsLeft === 0 || trip.status === 'full') {
    badge = { label: 'Full', cls: 'bg-gray-900 text-white dark:bg-zinc-950' };
  } else if (spotsLeft <= 2) {
    badge = {
      label: `${spotsLeft} ${spotsLeft === 1 ? 'spot' : 'spots'} left`,
      cls: 'bg-amber-400 text-gray-900',
    };
  } else if (trip.isNewListing) {
    badge = { label: 'New', cls: 'bg-white text-gray-900 dark:bg-zinc-900 dark:text-zinc-100' };
  }

  return (
    <li>
      <article className="group relative rounded-lg has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-4 has-[a:focus-visible]:outline-emerald-700">
        <div className="relative overflow-hidden rounded-lg bg-gray-100 dark:bg-zinc-900">
          {badge && (
            <p
              className={`absolute start-2 top-2 z-10 rounded-full px-2 py-1 text-xs font-medium ${badge.cls}`}
            >
              {badge.label}
            </p>
          )}
          <img
            alt={`${trip.title} — ${trip.destination}`}
            src={trip.coverImage || FALLBACK_TRIP_IMAGE}
            onError={(e) => {
              if (e.currentTarget.src !== FALLBACK_TRIP_IMAGE) {
                e.currentTarget.src = FALLBACK_TRIP_IMAGE;
              }
            }}
            loading="lazy"
            className="aspect-square w-full object-cover transition duration-500 group-hover:scale-105"
          />
        </div>

        <h3 className="mt-3 text-sm font-medium text-gray-900 dark:text-zinc-100">
          <Link
            to={`/trips/${trip._id}`}
            className="after:absolute after:inset-0 focus-visible:outline-2 focus-visible:outline-transparent"
          >
            {trip.title}
          </Link>
        </h3>

        <p className="mt-1 text-xs text-gray-600 dark:text-zinc-400">
          {trip.category} &middot; {trip.durationDays}d &middot;{' '}
          {formatShortDate(trip.startDate)}
        </p>

        <div className="mt-1 flex items-center justify-between gap-2">
          <p className="text-sm font-medium text-gray-900 dark:text-zinc-100">
            {formatINR(trip.budgetEstimate)}
          </p>
          {trip.creator && (
            <p className="text-xs text-gray-500 dark:text-zinc-400">
              {trip.creator.name?.split(' ')[0]}
              {trip.creator.ratingAverage > 0 ? ` · ★ ${trip.creator.ratingAverage}` : ''}
            </p>
          )}
        </div>
      </article>
    </li>
  );
}
