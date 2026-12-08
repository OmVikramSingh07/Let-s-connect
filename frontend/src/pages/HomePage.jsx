import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { apiRequest } from '../lib/api.js';
import FilterSidebar from '../components/FilterSidebar.jsx';
import TripCard from '../components/TripCard.jsx';

const INITIAL_FILTERS = {
  search: '',
  category: [],
  season: [],
  groupSize: [],
  minBudget: '',
  maxBudget: '',
  sort: 'popular',
  page: 1,
};

export default function HomePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [filters, setFilters] = useState(() => ({
    ...INITIAL_FILTERS,
    search: searchParams.get('search') || '',
  }));
  const [trips, setTrips] = useState([]);
  const [facets, setFacets] = useState(null);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  useEffect(() => {
    const querySearch = searchParams.get('search') || '';
    setFilters((prev) =>
      prev.search === querySearch ? prev : { ...prev, search: querySearch, page: 1 }
    );
  }, [searchParams]);

  const fetchTrips = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams();
      if (filters.search) params.set('search', filters.search);
      if (filters.category.length) params.set('category', filters.category.join(','));
      if (filters.season.length) params.set('season', filters.season.join(','));
      if (filters.groupSize.length) params.set('groupSize', filters.groupSize.join(','));
      if (filters.minBudget !== '') params.set('minBudget', filters.minBudget);
      if (filters.maxBudget !== '') params.set('maxBudget', filters.maxBudget);
      if (filters.sort) params.set('sort', filters.sort);
      params.set('page', String(filters.page));
      params.set('limit', '6');

      const data = await apiRequest(`/trips?${params.toString()}`);
      setTrips(data.trips || []);
      setTotal(data.total || 0);
      setTotalPages(data.totalPages || 1);
      setFacets(data.facets || null);
    } catch (err) {
      setError(err.message || 'Could not load trips');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchTrips();
  }, [fetchTrips]);

  const handleReset = () => {
    setFilters(INITIAL_FILTERS);
    if (searchParams.has('search')) {
      setSearchParams({});
    }
  };

  const pageNumbers = Array.from({ length: totalPages }, (_, idx) => idx + 1);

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
          <li aria-current="page" className="text-gray-800 dark:text-zinc-200">
            Upcoming trips
          </li>
        </ol>
      </nav>

      <div className="mt-4 sm:flex sm:items-end sm:justify-between">
        <div className="max-w-lg">
          <h1 className="text-2xl font-semibold text-gray-900 sm:text-3xl dark:text-zinc-100">
            Trips &amp; companions
          </h1>
          <p className="mt-2 text-sm text-gray-600 dark:text-zinc-400">
            Small-group itineraries and weekend routes posted by solo travelers looking to split
            costs and share the road.
          </p>
        </div>

        <p className="mt-4 text-sm text-gray-500 sm:mt-0 dark:text-zinc-400">
          {total} {total === 1 ? 'result' : 'results'}
        </p>
      </div>

      {filters.search && (
        <div className="mt-4 flex items-center gap-2 text-sm text-gray-600 dark:text-zinc-400">
          <span>
            Showing matches for{' '}
            <strong className="font-medium text-gray-900 dark:text-zinc-100">
              &ldquo;{filters.search}&rdquo;
            </strong>
          </span>
          <button
            type="button"
            onClick={handleReset}
            className="text-xs font-medium text-emerald-700 hover:underline dark:text-emerald-400"
          >
            Clear search
          </button>
        </div>
      )}

      <div className="mt-6 block lg:hidden">
        <button
          type="button"
          onClick={() => setMobileFiltersOpen((prev) => !prev)}
          aria-expanded={mobileFiltersOpen}
          className="flex cursor-pointer items-center gap-2 rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-900"
        >
          <svg
            aria-hidden="true"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth="1.5"
            stroke="currentColor"
            className="size-4"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M10.5 6h9.75M10.5 6a1.5 1.5 0 1 1-3 0m3 0a1.5 1.5 0 1 0-3 0M3.75 6H7.5m3 12h9.75m-9.75 0a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m-3.75 0H7.5m9-6h3.75m-3.75 0a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m-9.75 0h9.75"
            />
          </svg>
          Filters &amp; sorting
        </button>

        {mobileFiltersOpen && (
          <div className="mt-4 rounded-lg border border-gray-200 bg-gray-50 p-4 dark:border-zinc-800 dark:bg-zinc-900">
            <FilterSidebar
              filters={filters}
              facets={facets}
              onChange={setFilters}
              onReset={handleReset}
            />
          </div>
        )}
      </div>

      <div className="mt-6 lg:grid lg:grid-cols-4 lg:items-start lg:gap-8">
        <aside aria-label="Trip filters" className="hidden lg:block">
          <FilterSidebar
            filters={filters}
            facets={facets}
            onChange={setFilters}
            onReset={handleReset}
          />
        </aside>

        <div className="mt-6 lg:col-span-3 lg:mt-0">
          {error ? (
            <div className="rounded-lg border border-amber-200 bg-amber-50 p-6 text-sm text-gray-800 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-zinc-200">
              <p className="font-medium">Unable to reach the Let&apos;s Connect server</p>
              <p className="mt-1 text-gray-600 dark:text-zinc-400">{error}</p>
            </div>
          ) : loading ? (
            <ul className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <li key={i} className="animate-pulse">
                  <div className="aspect-square w-full rounded-lg bg-gray-100 dark:bg-zinc-900" />
                  <div className="mt-3 h-4 w-3/4 rounded bg-gray-100 dark:bg-zinc-900" />
                  <div className="mt-2 h-3 w-1/2 rounded bg-gray-100 dark:bg-zinc-900" />
                  <div className="mt-2 h-4 w-1/4 rounded bg-gray-100 dark:bg-zinc-900" />
                </li>
              ))}
            </ul>
          ) : trips.length === 0 ? (
            <div className="rounded-lg border border-gray-200 bg-gray-50 p-10 text-center dark:border-zinc-800 dark:bg-zinc-900">
              <p className="text-sm font-medium text-gray-900 dark:text-zinc-100">
                No trips match those filters right now.
              </p>
              <p className="mt-1 text-sm text-gray-600 dark:text-zinc-400">
                Try widening your budget range or post your own itinerary for other travelers.
              </p>
              <div className="mt-5 flex justify-center gap-3">
                <button
                  type="button"
                  onClick={handleReset}
                  className="rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200 dark:hover:bg-zinc-800"
                >
                  Reset filters
                </button>
                <Link
                  to="/create"
                  className="rounded-md bg-emerald-700 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-800"
                >
                  Plan a trip
                </Link>
              </div>
            </div>
          ) : (
            <>
              <ul className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3">
                {trips.map((trip) => (
                  <TripCard key={trip._id} trip={trip} />
                ))}
              </ul>

              {totalPages > 1 && (
                <nav
                  aria-label="Pagination"
                  className="mt-10 flex items-center justify-center gap-1"
                >
                  <button
                    type="button"
                    disabled={filters.page <= 1}
                    onClick={() =>
                      setFilters((prev) => ({ ...prev, page: Math.max(1, prev.page - 1) }))
                    }
                    className="inline-flex size-8 items-center justify-center rounded-md border border-gray-200 text-gray-500 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40 rtl:rotate-180 dark:border-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-900"
                  >
                    <span className="sr-only">Previous</span>
                    <svg
                      aria-hidden="true"
                      xmlns="http://www.w3.org/2000/svg"
                      className="size-3"
                      viewBox="0 0 20 20"
                      fill="currentColor"
                    >
                      <path
                        fillRule="evenodd"
                        d="M11.78 5.22a.75.75 0 0 1 0 1.06L8.06 10l3.72 3.72a.75.75 0 1 1-1.06 1.06l-4.25-4.25a.75.75 0 0 1 0-1.06l4.25-4.25a.75.75 0 0 1 1.06 0Z"
                        clipRule="evenodd"
                      />
                    </svg>
                  </button>

                  {pageNumbers.map((num) => (
                    <button
                      key={num}
                      type="button"
                      onClick={() => setFilters((prev) => ({ ...prev, page: num }))}
                      aria-current={filters.page === num ? 'page' : undefined}
                      className={
                        filters.page === num
                          ? 'inline-flex size-8 items-center justify-center rounded-md bg-emerald-700 text-sm font-medium text-white'
                          : 'inline-flex size-8 items-center justify-center rounded-md text-sm font-medium text-gray-700 hover:bg-gray-100 dark:text-zinc-300 dark:hover:bg-zinc-900'
                      }
                    >
                      {num}
                    </button>
                  ))}

                  <button
                    type="button"
                    disabled={filters.page >= totalPages}
                    onClick={() =>
                      setFilters((prev) => ({
                        ...prev,
                        page: Math.min(totalPages, prev.page + 1),
                      }))
                    }
                    className="inline-flex size-8 items-center justify-center rounded-md border border-gray-200 text-gray-500 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40 rtl:rotate-180 dark:border-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-900"
                  >
                    <span className="sr-only">Next</span>
                    <svg
                      aria-hidden="true"
                      xmlns="http://www.w3.org/2000/svg"
                      className="size-3"
                      viewBox="0 0 20 20"
                      fill="currentColor"
                    >
                      <path
                        fillRule="evenodd"
                        d="M8.22 5.22a.75.75 0 0 1 1.06 0l4.25 4.25a.75.75 0 0 1 0 1.06l-4.25 4.25a.75.75 0 0 1-1.06-1.06L11.94 10 8.22 6.28a.75.75 0 0 1 0-1.06Z"
                        clipRule="evenodd"
                      />
                    </svg>
                  </button>
                </nav>
              )}
            </>
          )}
        </div>
      </div>
    </main>
  );
}
