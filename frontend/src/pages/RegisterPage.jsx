import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import AvatarPicker from '../components/AvatarPicker.jsx';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    location: '',
    travelStyle: 'Backpacking',
    bio: '',
    avatar: '',
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      await register(form);
      navigate('/');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main id="main-content" className="mx-auto max-w-md px-4 py-12 sm:py-16">
      <h1 className="text-2xl font-semibold text-gray-900 dark:text-zinc-100">
        Create your traveler profile
      </h1>
      <p className="mt-2 text-sm text-gray-600 dark:text-zinc-400">
        A photo, short bio, and travel style help organizers know you&apos;re a good fit for their
        route.
      </p>

      <form onSubmit={handleSubmit} className="mt-8 space-y-5">
        {error && (
          <div className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300">
            {error}
          </div>
        )}

        <AvatarPicker
          value={form.avatar}
          name={form.name}
          onChange={(avatar) => setForm((prev) => ({ ...prev, avatar }))}
        />

        <div>
          <label htmlFor="reg-name" className="block text-xs font-medium text-gray-700 dark:text-zinc-300">
            Full name
          </label>
          <input
            id="reg-name"
            type="text"
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="e.g. Riya Verma"
            className="mt-1 w-full rounded-md border-gray-300 text-sm focus:border-emerald-600 focus:ring-emerald-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:placeholder:text-zinc-500"
          />
        </div>

        <div>
          <label htmlFor="reg-email" className="block text-xs font-medium text-gray-700 dark:text-zinc-300">
            Email address
          </label>
          <input
            id="reg-email"
            type="email"
            required
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            placeholder="you@example.com"
            className="mt-1 w-full rounded-md border-gray-300 text-sm focus:border-emerald-600 focus:ring-emerald-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:placeholder:text-zinc-500"
          />
        </div>

        <div>
          <label htmlFor="reg-password" className="block text-xs font-medium text-gray-700 dark:text-zinc-300">
            Password (min 6 characters)
          </label>
          <input
            id="reg-password"
            type="password"
            minLength={6}
            required
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            className="mt-1 w-full rounded-md border-gray-300 text-sm focus:border-emerald-600 focus:ring-emerald-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="reg-location" className="block text-xs font-medium text-gray-700 dark:text-zinc-300">
              Home city
            </label>
            <input
              id="reg-location"
              type="text"
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              placeholder="Bengaluru, India"
              className="mt-1 w-full rounded-md border-gray-300 text-sm focus:border-emerald-600 focus:ring-emerald-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:placeholder:text-zinc-500"
            />
          </div>

          <div>
            <label htmlFor="reg-style" className="block text-xs font-medium text-gray-700 dark:text-zinc-300">
              Travel style
            </label>
            <select
              id="reg-style"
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
        </div>

        <div>
          <label htmlFor="reg-bio" className="block text-xs font-medium text-gray-700 dark:text-zinc-300">
            Short intro (optional)
          </label>
          <textarea
            id="reg-bio"
            rows={3}
            value={form.bio}
            onChange={(e) => setForm({ ...form, bio: e.target.value })}
            placeholder="Share how you like to travel, pace, and interests..."
            className="mt-1 w-full rounded-md border-gray-300 text-sm focus:border-emerald-600 focus:ring-emerald-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:placeholder:text-zinc-500"
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-md bg-emerald-700 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-emerald-800 disabled:opacity-50"
        >
          {submitting ? 'Creating account...' : 'Create account'}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-gray-600 dark:text-zinc-400">
        Already have an account?{' '}
        <Link
          to="/login"
          className="font-medium text-emerald-700 hover:underline dark:text-emerald-400"
        >
          Sign in
        </Link>
      </p>
    </main>
  );
}
