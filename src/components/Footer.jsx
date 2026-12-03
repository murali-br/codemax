import { Link } from 'react-router-dom';

const FOOTER_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'Dashboard', to: '/dashboard' },
  { label: 'Create Blog', to: '/create-blog' },
  { label: 'Login', to: '/login' },
  { label: 'Register', to: '/register' },
];

export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-8 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
        <div>
          <Link to="/" className="text-base font-bold tracking-tight text-slate-900">
            Inkline
          </Link>
          <p className="mt-1 text-sm text-slate-500">
            A clean, responsive frontend blog application for thoughtful writing and reading.
          </p>
        </div>

        <nav aria-label="Footer navigation">
          <ul className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
            {FOOTER_LINKS.map((link) => (
              <li key={link.to}>
                <Link
                  to={link.to}
                  className="font-medium text-slate-600 transition-colors hover:text-blue-600"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <p className="text-xs text-slate-500">&copy; 2026 Inkline Blog. All rights reserved.</p>
      </div>
    </footer>
  );
}
