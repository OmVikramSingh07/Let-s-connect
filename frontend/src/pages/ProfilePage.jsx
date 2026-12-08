import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { apiRequest } from '../lib/api.js';
import { formatINR } from '../lib/format.js';
import { useAuth } from '../context/AuthContext.jsx';
import AvatarPicker from '../components/AvatarPicker.jsx';

export default function ProfilePage() {
  const { id } = useParams();
  const { user: currentUser, updateProfile } = useAuth();

  const targetUserId = id || currentUser?._id;
  const isOwnProfile = Boolean(currentUser && (!id || id === currentUser._id));

  const [profile, setProfile] = useState(null);
  const [trips, setTrips] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({
    name: '',
    location: '',
    bio: '',
    travelStyle: 'Backpacking',
    avatar: '',
  });
  const [savedMsg, setSavedMsg] = useState('');

  useEffect(() => {
    if (!targetUserId) {
      setLoading(false);
      return;
    }
    let active = true;
    async function load() {
      setLoading(true);
      try {
        const data = await apiRequest(`/auth/users/${targetUserId}`);
        if (!active) return;
        setProfile(data.user);
        setTrips(data.trips || []);
        setReviews(data.reviews || []);
        setForm({
          name: data.user.name || '',
          location: data.user.location || '',
          bio: data.user.bio || '',
          travelStyle: data.user.travelStyle || 'Backpacking',
          avatar: data.user.avatar || '',
        });
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [targetUserId]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSavedMsg('');
    const updated = await updateProfile(form);
    setProfile((prev) => ({ ...prev, ...updated }));
    setEditing(false);
    setSavedMsg('Profile updated.');
  };

  if (!targetUserId) {
    return (
      <main id="main-content" className="mx-auto max-w-2xl px-4 py-16 text-center">
        <h1 className="text-2xl font-semibold text-gray-900 dark:text-zinc-100">
          Traveler profile
        </h1>
        <p className="mt-2 text-sm text-gray-600 dark:text-zinc-400">
          Sign in to view or edit your profile.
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

  if (loading || !profile) {
    return (
      <main id="main-content" className="mx-auto max-w-4xl px-4 py-12">
        <p className="text-sm text-gray-500 dark:text-zinc-400">Loading traveler profile...</p>
      </main>
    );
  }

  return (
    <main id="main-content" className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-gray-200 pb-8 dark:border-zinc-800">
        <div className="flex items-center gap-4">
          {profile.avatar ? (
            <img
              src={profile.avatar}
              alt={profile.name}
              className="size-16 rounded-full object-cover bg-gray-100 dark:bg-zinc-800"
            />
          ) : (
            <div className="flex size-16 items-center justify-center rounded-full bg-emerald-700 text-xl font-semibold text-white">
              {profile.name?.charAt(0)?.toUpperCase() || 'T'}
            </div>
          )}
          <div>
            <h1 className="text-2xl font-semibold text-gray-900 dark:text-zinc-100">
              {profile.name}
            </h1>
            <p className="text-sm text-gray-600 dark:text-zinc-400">
              {profile.location || 'Location not set'} &middot; {profile.travelStyle}
            </p>
            <p className="mt-1 text-xs text-gray-500 dark:text-zinc-400">
              {profile.ratingCount > 0
                ? `★ ${profile.ratingAverage} from ${profile.ratingCount} co-traveler ${
                    profile.ratingCount === 1 ? 'review' : 'reviews'
                  }`
                : 'No co-traveler reviews yet'}
            </p>
          </div>
        </div>

        {isOwnProfile && (
          <button
            type="button"
            onClick={() => setEditing((prev) => !prev)}
            className="rounded-md border border-gray-300 px-3.5 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800"
          >
            {editing ? 'Cancel' : 'Edit profile'}
          </button>
        )}
      </div>

      {savedMsg && (
        <p className="mt-4 text-sm text-emerald-700 dark:text-emerald-400">{savedMsg}</p>
      )}

      {editing ? (
        <form
          onSubmit={handleSave}
          className="mt-6 space-y-4 rounded-lg border border-gray-200 p-5 dark:border-zinc-800 dark:bg-zinc-900/50"
        >
          <AvatarPicker
            value={form.avatar}
            name={form.name}
            onChange={(avatar) => setForm((prev) => ({ ...prev, avatar }))}
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="prof-name" className="block text-xs font-medium text-gray-700 dark:text-zinc-300">
                Name
              </label>
              <input
                id="prof-name"
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="mt-1 w-full rounded-md border-gray-300 text-sm focus:border-emerald-600 focus:ring-emerald-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
              />
            </div>
            <div>
              <label htmlFor="prof-loc" className="block text-xs font-medium text-gray-700 dark:text-zinc-300">
                Home city
              </label>
              <input
                id="prof-loc"
                type="text"
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                className="mt-1 w-full rounded-md border-gray-300 text-sm focus:border-emerald-600 focus:ring-emerald-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
              />
            </div>
          </div>

          <div>
            <label htmlFor="prof-style" className="block text-xs font-medium text-gray-700 dark:text-zinc-300">
              Preferred travel style
            </label>
            <select
              id="prof-style"
              value={form.travelStyle}
              onChange={(e) => setForm({ ...form, travelStyle: e.target.value })}
              className="mt-1 w-full rounded-md border-gray-300 text-sm focus:border-emerald-600 focus:ring-emerald-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
            >
              <option value="Backpacking">Backpacking</option>
              <option value="Road trip">Road trip</option>
              <option value="Cultural">Cultural</option>
              <option value="Trekking">Trekking</option>
              <option value="Slow travel">Slow travel</option>
            </select>
          </div>

          <div>
            <label htmlFor="prof-bio" className="block text-xs font-medium text-gray-700 dark:text-zinc-300">
              Bio
            </label>
            <textarea
              id="prof-bio"
              rows={3}
              value={form.bio}
              onChange={(e) => setForm({ ...form, bio: e.target.value })}
              className="mt-1 w-full rounded-md border-gray-300 text-sm focus:border-emerald-600 focus:ring-emerald-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
            />
          </div>

          <button
            type="submit"
            className="rounded-md bg-emerald-700 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-800"
          >
            Save changes
          </button>
        </form>
      ) : (
        profile.bio && (
          <p className="mt-6 text-sm leading-relaxed text-gray-700 dark:text-zinc-300">
            {profile.bio}
          </p>
        )
      )}

      <section className="mt-10 border-t border-gray-200 pt-8 dark:border-zinc-800">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-zinc-100">Trips organized</h2>
        {trips.length === 0 ? (
          <p className="mt-2 text-sm text-gray-500 dark:text-zinc-400">
            No organized trips listed yet.
          </p>
        ) : (
          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            {trips.map((trip) => (
              <Link
                key={trip._id}
                to={`/trips/${trip._id}`}
                className="group rounded-lg border border-gray-200 p-3 hover:border-gray-300 dark:border-zinc-800 dark:bg-zinc-900/40 dark:hover:border-zinc-700"
              >
                <img
                  src={trip.coverImage}
                  alt={trip.title}
                  className="aspect-square w-full rounded-md object-cover bg-gray-100 dark:bg-zinc-800"
                />
                <h3 className="mt-2 text-sm font-medium text-gray-900 dark:text-zinc-100">
                  {trip.title}
                </h3>
                <p className="text-xs text-gray-500 dark:text-zinc-400">
                  {trip.destination} &middot; {formatINR(trip.budgetEstimate)}
                </p>
              </Link>
            ))}
          </div>
        )}
      </section>

      <section className="mt-10 border-t border-gray-200 pt-8 dark:border-zinc-800">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-zinc-100">
          Co-traveler reviews
        </h2>
        {reviews.length === 0 ? (
          <p className="mt-2 text-sm text-gray-500 dark:text-zinc-400">
            No reviews received yet.
          </p>
        ) : (
          <div className="mt-4 space-y-4">
            {reviews.map((rev) => (
              <article
                key={rev._id}
                className="rounded-lg border border-gray-200 p-4 dark:border-zinc-800 dark:bg-zinc-900/40"
              >
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-gray-900 dark:text-zinc-100">
                    {rev.reviewer?.name}{' '}
                    <span className="font-normal text-gray-500 dark:text-zinc-400">
                      on {rev.trip?.title || 'a shared trip'}
                    </span>
                  </p>
                  <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-medium text-gray-900 dark:bg-amber-400/20 dark:text-amber-300">
                    ★ {rev.rating}
                  </span>
                </div>
                {rev.comment && (
                  <p className="mt-2 text-sm text-gray-600 dark:text-zinc-300">{rev.comment}</p>
                )}
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
