import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useTheme } from '../context/ThemeContext.jsx';

export default function Navbar({ onSearchSubmit }) {
  const { user, pendingInboxCount, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchValue, setSearchValue] = useState('');
  const navToggleRef = useRef(null);
  const searchInputRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        if (mobileOpen) {
          setMobileOpen(false);
          navToggleRef.current?.focus();
        }
        if (searchOpen) {
          setSearchOpen(false);
        }
      }
    }
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [mobileOpen, searchOpen]);

  useEffect(() => {
    if (searchOpen) {
      searchInputRef.current?.focus();
    }
  }, [searchOpen]);

  const handleSearch = (e) => {
    e.preventDefault();
    if (onSearchSubmit) {
      onSearchSubmit(searchValue);
    } else {
      navigate(`/?search=${encodeURIComponent(searchValue.trim())}`);
    }
    setSearchOpen(false);
  };

  const navLinkClass = ({ isActive }) =>
    isActive
      ? 'font-medium text-gray-900 dark:text-zinc-100'
      : 'text-gray-600 transition hover:text-gray-900 dark:text-zinc-400 dark:hover:text-zinc-100';

  const mobileNavLinkClass = ({ isActive }) =>
    isActive
      ? 'block rounded-lg bg-gray-100 px-3 py-2 font-medium text-gray-900 dark:bg-zinc-800 dark:text-zinc-100'
      : 'block rounded-lg px-3 py-2 text-gray-600 hover:bg-gray-50 dark:text-zinc-300 dark:hover:bg-zinc-900';

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-emerald-700 focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-white"
      >
        Skip to content
      </a>

      <header className="border-b border-gray-100 bg-white dark:border-zinc-800 dark:bg-zinc-950">
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-6 px-4 sm:px-6 lg:px-8">
          <Link to="/" className="flex items-center gap-2 text-emerald-700 dark:text-emerald-500">
            <svg
              aria-hidden="true"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth="1.75"
              stroke="currentColor"
              className="size-6"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M3 20l7-15 4 9 3-6 4 12H3Z"
              />
            </svg>
            <span className="text-sm font-semibold tracking-tight text-gray-900 dark:text-zinc-100">
              Let&apos;s Connect
            </span>
          </Link>

          <nav aria-label="Global" className="hidden md:block">
            <ul className="flex items-center gap-6 text-sm">
              <li>
                <NavLink to="/" end className={navLinkClass}>
                  Explore trips
                </NavLink>
              </li>
              <li>
                <NavLink to="/create" className={navLinkClass}>
                  Plan a trip
                </NavLink>
              </li>
              <li>
                <NavLink to="/guides" className={navLinkClass}>
                  Guides
                </NavLink>
              </li>
              <li>
                <NavLink to="/about" className={navLinkClass}>
                  About
                </NavLink>
              </li>
            </ul>
          </nav>

          <div className="ms-auto flex items-center gap-1">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              title={isDark ? 'Light mode' : 'Dark mode'}
              className="rounded-md p-2 text-gray-600 transition hover:bg-gray-100 hover:text-gray-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
            >
              <span className="sr-only">
                {isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              </span>
              {isDark ? (
                <svg
                  aria-hidden="true"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth="1.5"
                  stroke="currentColor"
                  className="size-5"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M12 3v2.25m6.364.386-1.591 1.591M21 12h-2.25m-.386 6.364-1.591-1.591M12 18.75V21m-4.773-4.227-1.591 1.591M5.25 12H3m4.227-4.773L5.636 5.636M15.75 12a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0Z"
                  />
                </svg>
              ) : (
                <svg
                  aria-hidden="true"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth="1.5"
                  stroke="currentColor"
                  className="size-5"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M21.752 15.002A9.72 9.72 0 0 1 18 15.75c-5.385 0-9.75-4.365-9.75-9.75 0-1.33.266-2.597.748-3.752A9.753 9.753 0 0 0 3 11.25C3 16.635 7.365 21 12.75 21a9.753 9.753 0 0 0 9.002-5.998Z"
                  />
                </svg>
              )}
            </button>

            <button
              type="button"
              onClick={() => setSearchOpen((prev) => !prev)}
              aria-expanded={searchOpen}
              aria-label="Search trips"
              className="rounded-md p-2 text-gray-600 transition hover:bg-gray-100 hover:text-gray-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
            >
              <span className="sr-only">Search trips</span>
              <svg
                aria-hidden="true"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth="1.5"
                stroke="currentColor"
                className="size-5"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z"
                />
              </svg>
            </button>

            <Link
              to="/my-trips"
              className="relative rounded-md p-2 text-gray-600 transition hover:bg-gray-100 hover:text-gray-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
            >
              <span className="sr-only">
                My trips and requests, {pendingInboxCount} pending
              </span>
              <svg
                aria-hidden="true"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth="1.5"
                stroke="currentColor"
                className="size-5"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M9 6.75V15m6-6v8.25m.503 3.498 4.875-2.437c.381-.19.622-.58.622-1.006V4.82c0-.836-.88-1.38-1.628-1.006l-3.869 1.934c-.317.159-.69.159-1.006 0L9.503 3.252a1.125 1.125 0 0 0-1.006 0L3.622 5.689C3.24 5.88 3 6.27 3 6.695V19.18c0 .836.88 1.38 1.628 1.006l3.869-1.934c.317-.159.69-.159 1.006 0l4.994 2.497c.317.158.69.158 1.006 0Z"
                />
              </svg>
              {pendingInboxCount > 0 && (
                <span className="absolute end-0.5 top-0.5 flex size-4 items-center justify-center rounded-full bg-emerald-700 text-[10px] font-medium text-white">
                  {pendingInboxCount}
                </span>
              )}
            </Link>

            {user ? (
              <div className="hidden items-center gap-2 ps-2 md:flex">
                <Link
                  to="/profile"
                  className="flex items-center gap-2 rounded-md px-2.5 py-1.5 text-sm font-medium text-gray-700 transition hover:bg-gray-100 hover:text-gray-900 dark:text-zinc-200 dark:hover:bg-zinc-800 dark:hover:text-white"
                >
                  {user.avatar ? (
                    <img
                      src={user.avatar}
                      alt={user.name}
                      className="size-6 rounded-full object-cover bg-gray-100 dark:bg-zinc-800"
                    />
                  ) : (
                    <span className="flex size-6 items-center justify-center rounded-full bg-emerald-700 text-xs font-semibold text-white">
                      {user.name?.charAt(0)?.toUpperCase() || 'T'}
                    </span>
                  )}
                  <span>{user.name.split(' ')[0]}</span>
                </Link>
                <button
                  type="button"
                  onClick={logout}
                  className="rounded-md px-2.5 py-1.5 text-xs font-medium text-gray-500 transition hover:bg-gray-100 hover:text-gray-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
                >
                  Sign out
                </button>
              </div>
            ) : (
              <div className="hidden items-center ps-2 md:flex">
                <Link
                  to="/login"
                  className="rounded-md bg-emerald-700 px-3 py-1.5 text-sm font-medium text-white transition hover:bg-emerald-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
                >
                  Sign in
                </Link>
              </div>
            )}

            <button
              ref={navToggleRef}
              type="button"
              id="nav-toggle"
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="rounded-md p-2 text-gray-600 transition hover:bg-gray-100 focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2 md:hidden dark:text-zinc-400 dark:hover:bg-zinc-800"
            >
              <span className="sr-only">Toggle menu</span>
              <svg
                aria-hidden="true"
                xmlns="http://www.w3.org/2000/svg"
                className="size-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5"
                />
              </svg>
            </button>
          </div>
        </div>

        {searchOpen && (
          <div className="border-t border-gray-100 bg-gray-50 dark:border-zinc-800 dark:bg-zinc-900">
            <form
              onSubmit={handleSearch}
              className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3 sm:px-6 lg:px-8"
            >
              <label htmlFor="global-trip-search" className="sr-only">
                Search destinations or trips
              </label>
              <input
                ref={searchInputRef}
                id="global-trip-search"
                type="search"
                value={searchValue}
                onChange={(e) => setSearchValue(e.target.value)}
                placeholder="Search destination, route, or tag (e.g. Spiti, Kyoto, rail)..."
                className="w-full rounded-md border-gray-300 text-sm focus:border-emerald-600 focus:ring-emerald-600 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:placeholder:text-zinc-500"
              />
              <button
                type="submit"
                className="shrink-0 rounded-md bg-emerald-700 px-4 py-2 text-sm font-medium text-white transition hover:bg-emerald-800"
              >
                Search
              </button>
            </form>
          </div>
        )}

        <nav
          id="mobile-nav"
          hidden={!mobileOpen}
          aria-label="Global Mobile"
          className="border-t border-gray-100 md:hidden dark:border-zinc-800"
        >
          <ul className="space-y-1 px-4 py-4 text-sm">
            <li>
              <NavLink
                to="/"
                end
                onClick={() => setMobileOpen(false)}
                className={mobileNavLinkClass}
              >
                Explore trips
              </NavLink>
            </li>
            <li>
              <NavLink
                to="/create"
                onClick={() => setMobileOpen(false)}
                className={mobileNavLinkClass}
              >
                Plan a trip
              </NavLink>
            </li>
            <li>
              <NavLink
                to="/my-trips"
                onClick={() => setMobileOpen(false)}
                className={mobileNavLinkClass}
              >
                My trips {pendingInboxCount > 0 ? `(${pendingInboxCount})` : ''}
              </NavLink>
            </li>
            <li>
              <NavLink
                to="/guides"
                onClick={() => setMobileOpen(false)}
                className={mobileNavLinkClass}
              >
                Guides
              </NavLink>
            </li>
            <li>
              <NavLink
                to="/about"
                onClick={() => setMobileOpen(false)}
                className={mobileNavLinkClass}
              >
                About
              </NavLink>
            </li>
            <li className="border-t border-gray-100 pt-2 dark:border-zinc-800">
              {user ? (
                <div className="flex items-center justify-between px-3 py-2">
                  <Link
                    to="/profile"
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-2 font-medium text-gray-900 dark:text-zinc-100"
                  >
                    {user.avatar && (
                      <img
                        src={user.avatar}
                        alt={user.name}
                        className="size-6 rounded-full object-cover"
                      />
                    )}
                    <span>{user.name}</span>
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      logout();
                      setMobileOpen(false);
                    }}
                    className="text-xs font-medium text-gray-500 dark:text-zinc-400"
                  >
                    Sign out
                  </button>
                </div>
              ) : (
                <div className="pt-1">
                  <Link
                    to="/login"
                    onClick={() => setMobileOpen(false)}
                    className="block w-full rounded-md bg-emerald-700 px-3 py-2 text-center font-medium text-white"
                  >
                    Sign in
                  </Link>
                </div>
              )}
            </li>
          </ul>
        </nav>
      </header>
    </>
  );
}
