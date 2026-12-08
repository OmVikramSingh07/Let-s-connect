import { Link } from 'react-router-dom';

export default function AboutPage() {
  return (
    <main id="main-content" className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <nav aria-label="Breadcrumb">
        <ol className="flex items-center gap-1 text-xs text-gray-500 dark:text-zinc-400">
          <li>
            <Link to="/" className="hover:text-gray-800 dark:hover:text-zinc-200">
              Home
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li aria-current="page" className="text-gray-800 dark:text-zinc-200">
            About
          </li>
        </ol>
      </nav>

      <div className="mt-4 max-w-2xl">
        <h1 className="text-2xl font-semibold text-gray-900 sm:text-3xl dark:text-zinc-100">
          About Let&apos;s Connect
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-gray-600 dark:text-zinc-400">
          Solo travel shouldn&apos;t mean paying double for a 4x4 crossing, skipping remote trails for
          lack of a partner, or eating every meal alone when you&apos;d rather share a table.
        </p>
        <p className="mt-3 text-sm leading-relaxed text-gray-600 dark:text-zinc-400">
          Let&apos;s Connect is built as a calm, straightforward place to post real itineraries,
          discover small-group routes by budget and travel style, coordinate in live trip chat
          rooms, and build lasting trust through honest co-traveler reviews.
        </p>
      </div>

      <div className="mt-10 grid gap-6 border-t border-gray-200 pt-8 sm:grid-cols-3 dark:border-zinc-800">
        <div>
          <h2 className="text-sm font-semibold text-gray-900 dark:text-zinc-100">
            Real itineraries
          </h2>
          <p className="mt-1 text-sm text-gray-600 dark:text-zinc-400">
            Every listing is created by an actual traveler with concrete dates, capacity, and an
            honest cost split.
          </p>
        </div>
        <div>
          <h2 className="text-sm font-semibold text-gray-900 dark:text-zinc-100">
            Members-only chat
          </h2>
          <p className="mt-1 text-sm text-gray-600 dark:text-zinc-400">
            Real-time Socket.IO chat rooms stay private to confirmed companions on each trip.
          </p>
        </div>
        <div>
          <h2 className="text-sm font-semibold text-gray-900 dark:text-zinc-100">
            Verified reviews
          </h2>
          <p className="mt-1 text-sm text-gray-600 dark:text-zinc-400">
            Only travelers who shared a confirmed itinerary can leave ratings and notes for one
            another.
          </p>
        </div>
      </div>

      <section id="privacy" className="mt-12 border-t border-gray-200 pt-8 dark:border-zinc-800">
        <h2 className="text-base font-semibold text-gray-900 dark:text-zinc-100">
          Privacy &amp; Terms
        </h2>
        <p id="terms" className="mt-2 text-sm text-gray-600 dark:text-zinc-400">
          Your email address is never shown on public traveler profiles. Passwords are salted and
          hashed with bcrypt, and trip group messages are visible only to accepted trip members.
        </p>
      </section>
    </main>
  );
}
