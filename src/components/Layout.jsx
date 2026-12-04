import { useEffect } from 'react';
import Navbar from './Navbar';
import Footer from './Footer';

export default function Layout({ title, authUser, onLogout, children }) {
  // Update document title on route changes (DOM fundamentals)
  useEffect(() => {
    if (title) {
      document.title = `${title} | Inkline Blog`;
    } else {
      document.title = 'Inkline | Modern Blog Application';
    }
  }, [title]);

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900 antialiased">
      <Navbar authUser={authUser} onLogout={onLogout} />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
