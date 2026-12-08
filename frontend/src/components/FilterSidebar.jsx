import { SEASON_OPTIONS } from '../lib/format.js';

export default function FilterSidebar({ filters, facets, onChange, onReset }) {
  const categories = ['Backpacking', 'Road trip', 'Cultural', 'Trekking'];
  const groupSizes = [
    { value: '2', label: '2 travelers' },
    { value: '3-4', label: '3–4 travelers' },
    { value: '5+', label: '5+ travelers' },
  ];

  const toggleMulti = (key, value) => {
    const current = filters[key] || [];
    const next = current.includes(value)
      ? current.filter((item) => item !== value)
      : [...current, value];
    onChange({ ...filters, [key]: next, page: 1 });
  };

  const hasActiveFilters =
    filters.category.length > 0 ||
    filters.season.length > 0 ||
    filters.groupSize.length > 0 ||
    filters.minBudget !== '' ||
    filters.maxBudget !== '' ||
    filters.search !== '';

  return (
    <div className="space-y-6">
      <div>
        <label htmlFor="SortBy" className="block text-xs font-medium text-gray-700 dark:text-zinc-300">
          Sort by
        </label>
        <select
          id="SortBy"
          value={filters.sort}
          onChange={(e) => onChange({ ...filters, sort: e.target.value, page: 1 })}
          className="mt-1 w-full rounded-md border-gray-300 text-sm focus:border-emerald-600 focus:ring-emerald-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
        >
          <option value="popular">Most popular</option>
          <option value="soonest">Soonest departure</option>
          <option value="budget_asc">Budget, low to high</option>
          <option value="budget_desc">Budget, high to low</option>
          <option value="newest">Newest</option>
        </select>
      </div>

      <fieldset className="border-t border-gray-200 pt-6 dark:border-zinc-800">
        <legend className="text-xs font-medium text-gray-700 dark:text-zinc-300">Travel style</legend>
        <div className="mt-3 space-y-2">
          {categories.map((cat) => (
            <label key={cat} className="flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={filters.category.includes(cat)}
                onChange={() => toggleMulti('category', cat)}
                className="size-4 rounded-sm border-gray-300 text-emerald-700 focus:ring-emerald-600 dark:border-zinc-600 dark:bg-zinc-900"
              />
              <span className="text-sm text-gray-700 dark:text-zinc-300">
                {cat} ({facets?.categories?.[cat] ?? 0})
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset className="border-t border-gray-200 pt-6 dark:border-zinc-800">
        <legend className="text-xs font-medium text-gray-700 dark:text-zinc-300">Best season</legend>
        <div className="mt-3 space-y-2">
          {SEASON_OPTIONS.map((season) => (
            <label key={season.value} className="flex cursor-pointer items-start gap-2">
              <input
                type="checkbox"
                checked={filters.season.includes(season.value)}
                onChange={() => toggleMulti('season', season.value)}
                className="mt-0.5 size-4 shrink-0 rounded-sm border-gray-300 text-emerald-700 focus:ring-emerald-600 dark:border-zinc-600 dark:bg-zinc-900"
              />
              <span className="text-sm text-gray-700 dark:text-zinc-300">
                {season.label}{' '}
                <span className="text-xs text-gray-500 dark:text-zinc-400">
                  ({facets?.seasons?.[season.value] ?? 0})
                </span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset className="border-t border-gray-200 pt-6 dark:border-zinc-800">
        <legend className="text-xs font-medium text-gray-700 dark:text-zinc-300">Group size</legend>
        <div className="mt-3 space-y-2">
          {groupSizes.map((size) => (
            <label key={size.value} className="flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={filters.groupSize.includes(size.value)}
                onChange={() => toggleMulti('groupSize', size.value)}
                className="size-4 rounded-sm border-gray-300 text-emerald-700 focus:ring-emerald-600 dark:border-zinc-600 dark:bg-zinc-900"
              />
              <span className="text-sm text-gray-700 dark:text-zinc-300">
                {size.label} ({facets?.groupSizes?.[size.value] ?? 0})
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset className="border-t border-gray-200 pt-6 dark:border-zinc-800">
        <legend className="text-xs font-medium text-gray-700 dark:text-zinc-300">
          Est. budget (INR)
        </legend>
        <div className="mt-3 flex items-center gap-3">
          <label className="flex items-center gap-1">
            <span className="text-sm text-gray-500 dark:text-zinc-400">₹</span>
            <input
              type="number"
              min="0"
              placeholder="Min"
              value={filters.minBudget}
              onChange={(e) =>
                onChange({ ...filters, minBudget: e.target.value, page: 1 })
              }
              className="w-full rounded-md border-gray-300 text-sm focus:border-emerald-600 focus:ring-emerald-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:placeholder:text-zinc-500"
            />
          </label>
          <span className="text-gray-400 dark:text-zinc-600">&ndash;</span>
          <label className="flex items-center gap-1">
            <span className="text-sm text-gray-500 dark:text-zinc-400">₹</span>
            <input
              type="number"
              min="0"
              placeholder="Max"
              value={filters.maxBudget}
              onChange={(e) =>
                onChange({ ...filters, maxBudget: e.target.value, page: 1 })
              }
              className="w-full rounded-md border-gray-300 text-sm focus:border-emerald-600 focus:ring-emerald-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:placeholder:text-zinc-500"
            />
          </label>
        </div>
      </fieldset>

      {hasActiveFilters && (
        <div className="border-t border-gray-200 pt-4 dark:border-zinc-800">
          <button
            type="button"
            onClick={onReset}
            className="text-xs font-medium text-emerald-700 hover:text-emerald-800 hover:underline dark:text-emerald-400 dark:hover:text-emerald-300"
          >
            Clear all filters
          </button>
        </div>
      )}
    </div>
  );
}
