import { Navigate, useLocation } from 'react-router-dom';

export default function ProtectedRoute({ authUser, isCheckingAuth, children }) {
  const location = useLocation();

  if (isCheckingAuth) {
    return (
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
        <div
          role="status"
          className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-600 shadow-sm"
        >
          Verifying authentication session...
        </div>
      </section>
    );
  }

  if (!authUser) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return children;
}
