import { Link } from 'react-router-dom';

export default function GuidesPage() {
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
            Field guides
          </li>
        </ol>
      </nav>

      <div className="mt-4 max-w-2xl">
        <h1 className="text-2xl font-semibold text-gray-900 sm:text-3xl dark:text-zinc-100">
          Field guides for traveling with companions
        </h1>
        <p className="mt-2 text-sm text-gray-600 dark:text-zinc-400">
          Practical checklists for meeting new road partners, keeping shared costs transparent, and
          staying safe on multi-day routes.
        </p>
      </div>

      <div className="mt-10 space-y-8 border-t border-gray-200 pt-8 dark:border-zinc-800">
        <section id="safety">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-zinc-100">
            1. Before you commit to a trip
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-gray-600 dark:text-zinc-400">
            Read past co-traveler reviews on the organizer&apos;s profile and introduce yourself
            clearly in the join request. Once accepted, use the group chat to agree on meeting
            points in daylight and share a live itinerary with a trusted family member or friend at
            home.
          </p>
        </section>

        <section id="splitting-costs" className="border-t border-gray-100 pt-8 dark:border-zinc-800">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-zinc-100">
            2. Splitting vehicles, cabins, and permits fairly
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-gray-600 dark:text-zinc-400">
            Every trip listing displays an estimated per-person budget. Before booking non-refundable
            4x4 rentals or mountain huts, agree in the group chat whether shared expenses will be
            settled daily or tracked in a shared ledger at the end of each leg.
          </p>
        </section>

        <section className="border-t border-gray-100 pt-8 dark:border-zinc-800">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-zinc-100">
            3. Pace &amp; expectations check
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-gray-600 dark:text-zinc-400">
            Great trips rarely depend on having identical hobbies—they depend on aligned wake-up
            times, accommodation comfort levels, and flexibility when weather shifts. State your
            non-negotiables early so everyone enjoys the road.
          </p>
        </section>
      </div>
    </main>
  );
}
