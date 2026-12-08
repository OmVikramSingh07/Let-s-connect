import { Link } from 'react-router-dom';

export default function Footer() {
  const linkClass =
    'rounded-xs hover:text-gray-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 dark:hover:text-zinc-100';

  return (
    <footer className="mt-16 border-t border-gray-100 bg-gray-50 dark:border-zinc-800 dark:bg-zinc-900/50">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
          <div className="col-span-2 sm:col-span-1">
            <p className="text-sm font-semibold text-gray-900 dark:text-zinc-100">
              Let&apos;s Connect
            </p>
            <p className="mt-2 text-sm text-gray-500 dark:text-zinc-400">
              Itineraries shared by real solo travelers, built for splitting costs and finding
              steady road partners.
            </p>
          </div>

          <nav aria-labelledby="footer-explore">
            <h2 id="footer-explore" className="text-sm font-medium text-gray-900 dark:text-zinc-100">
              Explore
            </h2>
            <ul className="mt-4 space-y-2 text-sm text-gray-500 dark:text-zinc-400">
              <li>
                <Link to="/" className={linkClass}>
                  Upcoming trips
                </Link>
              </li>
              <li>
                <Link to="/create" className={linkClass}>
                  Plan a trip
                </Link>
              </li>
              <li>
                <Link to="/my-trips" className={linkClass}>
                  My trips &amp; requests
                </Link>
              </li>
            </ul>
          </nav>

          <nav aria-labelledby="footer-support">
            <h2 id="footer-support" className="text-sm font-medium text-gray-900 dark:text-zinc-100">
              Support
            </h2>
            <ul className="mt-4 space-y-2 text-sm text-gray-500 dark:text-zinc-400">
              <li>
                <Link to="/guides" className={linkClass}>
                  Field guides
                </Link>
              </li>
              <li>
                <Link to="/guides#safety" className={linkClass}>
                  Safety &amp; trust
                </Link>
              </li>
              <li>
                <Link to="/guides#splitting-costs" className={linkClass}>
                  Cost sharing tips
                </Link>
              </li>
            </ul>
          </nav>

          <nav aria-labelledby="footer-company">
            <h2 id="footer-company" className="text-sm font-medium text-gray-900 dark:text-zinc-100">
              Community
            </h2>
            <ul className="mt-4 space-y-2 text-sm text-gray-500 dark:text-zinc-400">
              <li>
                <Link to="/about" className={linkClass}>
                  About
                </Link>
              </li>
              <li>
                <Link to="/register" className={linkClass}>
                  Create account
                </Link>
              </li>
              <li>
                <Link to="/profile" className={linkClass}>
                  Traveler profile
                </Link>
              </li>
            </ul>
          </nav>
        </div>

        <div className="mt-10 flex flex-col gap-4 border-t border-gray-200 pt-8 sm:flex-row sm:items-center sm:justify-between dark:border-zinc-800">
          <p className="text-xs text-gray-500 dark:text-zinc-500">
            &copy; 2026 Let&apos;s Connect. All rights reserved.
          </p>

          <nav aria-label="Legal">
            <ul className="flex gap-4 text-xs text-gray-500 dark:text-zinc-500">
              <li>
                <Link to="/about#privacy" className={linkClass}>
                  Privacy
                </Link>
              </li>
              <li>
                <Link to="/about#terms" className={linkClass}>
                  Terms
                </Link>
              </li>
            </ul>
          </nav>
        </div>
      </div>
    </footer>
  );
}
