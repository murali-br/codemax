import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';

const PRIMARY_NAV_ITEMS = [
  { label: 'Home', to: '/' },
  { label: 'Dashboard', to: '/dashboard' },
  { label: 'Create Blog', to: '/create-blog' },
];

const AUTH_NAV_ITEMS = [
  { label: 'Login', to: '/login', variant: 'ghost' },
  { label: 'Register', to: '/register', variant: 'primary' },
];

export default function Navbar({ authUser, onLogout }) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  // Close mobile menu on route navigation
  useEffect(() => {
    setIsMenuOpen(false);
  }, [location.pathname]);

  // Close mobile menu when Escape key is pressed (DOM event handling)
  useEffect(() => {
    if (!isMenuOpen) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setIsMenuOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isMenuOpen]);

  const handleLogoutClick = async () => {
    setIsLoggingOut(true);
    try {
      await onLogout?.();
      setIsMenuOpen(false);
      navigate('/login', { replace: true });
    } finally {
      setIsLoggingOut(false);
    }
  };

  const getDesktopLinkClass = ({ isActive }) =>
    [
      'nav-link rounded-lg px-3.5 py-2 text-sm font-medium transition-colors duration-150',
      isActive
        ? 'bg-blue-50 text-blue-700 font-semibold'
        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900',
    ].join(' ');

  const getAuthLinkClass = (variant, { isActive }) => {
    if (variant === 'primary') {
      return [
        'rounded-lg px-4 py-2 text-sm font-semibold transition-all duration-150',
        isActive
          ? 'bg-blue-700 text-white ring-2 ring-blue-300'
          : 'bg-blue-600 text-white shadow-sm hover:bg-blue-700',
      ].join(' ');
    }

    return [
      'rounded-lg px-3.5 py-2 text-sm font-medium transition-colors duration-150',
      isActive
        ? 'bg-slate-100 text-slate-900 font-semibold'
        : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900',
    ].join(' ');
  };

  const getMobileLinkClass = ({ isActive }) =>
    [
      'flex min-h-[44px] items-center rounded-lg px-3.5 py-2.5 text-sm font-medium transition-colors duration-150',
      isActive
        ? 'bg-blue-50 text-blue-700 font-semibold'
        : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900',
    ].join(' ');

  return (
    <header className="site-header sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
        <Link
          to="/"
          className="inline-flex items-center gap-2.5 text-slate-900 transition-opacity hover:opacity-85"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600 text-white shadow-sm">
            <svg
              aria-hidden="true"
              className="h-5 w-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M12 20h9" />
              <path d="M16.5 3.5a2.121 2.121 0 1 1 3 3L7 19l-4 1 1-4Z" />
            </svg>
          </span>
          <span className="text-lg font-bold tracking-tight">Inkline</span>
        </Link>

        {/* Desktop Navigation */}
        <nav
          aria-label="Primary navigation"
          className="hidden flex-1 items-center justify-between pl-8 md:flex"
        >
          <ul className="flex items-center gap-1">
            {PRIMARY_NAV_ITEMS.map((item) => (
              <li key={item.to}>
                <NavLink to={item.to} end={item.to === '/'} className={getDesktopLinkClass}>
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>

          {authUser ? (
            <div className="flex items-center gap-3">
              <span className="text-sm font-medium text-slate-700">{authUser.fullName}</span>
              <button
                type="button"
                disabled={isLoggingOut}
                onClick={handleLogoutClick}
                className="cursor-pointer rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isLoggingOut ? 'Logging out...' : 'Logout'}
              </button>
            </div>
          ) : (
            <ul className="flex items-center gap-2">
              {AUTH_NAV_ITEMS.map((item) => (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    className={(state) => getAuthLinkClass(item.variant, state)}
                  >
                    {item.label}
                  </NavLink>
                </li>
              ))}
            </ul>
          )}
        </nav>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setIsMenuOpen((prev) => !prev)}
          aria-expanded={isMenuOpen}
          aria-controls="mobile-navigation"
          aria-label={isMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          className="inline-flex min-h-[42px] min-w-[42px] items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 transition-colors hover:bg-slate-100 md:hidden"
        >
          {isMenuOpen ? (
            <svg
              aria-hidden="true"
              className="h-5 w-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          ) : (
            <svg
              aria-hidden="true"
              className="h-5 w-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <line x1="3" y1="6" x2="21" y2="6" />
              <line x1="3" y1="12" x2="21" y2="12" />
              <line x1="3" y1="18" x2="21" y2="18" />
            </svg>
          )}
        </button>
      </div>

      {/* Mobile Navigation Drawer */}
      {isMenuOpen && (
        <nav
          id="mobile-navigation"
          aria-label="Mobile navigation"
          className="border-t border-slate-200 bg-white px-4 py-3 shadow-sm md:hidden"
        >
          <ul className="flex flex-col gap-1">
            {PRIMARY_NAV_ITEMS.map((item) => (
              <li key={item.to}>
                <NavLink to={item.to} end={item.to === '/'} className={getMobileLinkClass}>
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>
          <div className="mt-3 border-t border-slate-100 pt-3">
            {authUser ? (
              <div className="flex flex-col gap-2">
                <p className="px-3.5 text-xs font-medium text-slate-500">
                  Signed in as <strong className="text-slate-800">{authUser.fullName}</strong>
                </p>
                <button
                  type="button"
                  disabled={isLoggingOut}
                  onClick={handleLogoutClick}
                  className="flex min-h-[44px] w-full cursor-pointer items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isLoggingOut ? 'Logging out...' : 'Logout'}
                </button>
              </div>
            ) : (
              <ul className="flex flex-col gap-2">
                <li>
                  <NavLink to="/login" className={getMobileLinkClass}>
                    Login
                  </NavLink>
                </li>
                <li>
                  <NavLink
                    to="/register"
                    className="flex min-h-[44px] items-center justify-center rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700"
                  >
                    Register
                  </NavLink>
                </li>
              </ul>
            )}
          </div>
        </nav>
      )}
    </header>
  );
}
