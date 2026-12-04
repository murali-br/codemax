import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { deleteBlogPost, fetchMyBlogs } from '../utils/api';
import { summarizeBlogData } from '../utils/validation';

export default function DashboardPage({
  authUser,
  onLogout,
  onSessionExpired,
  onSyncDeletePost,
}) {
  const [myPosts, setMyPosts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [blogPendingDelete, setBlogPendingDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [actionSuccess, setActionSuccess] = useState('');
  const [actionError, setActionError] = useState('');
  const navigate = useNavigate();

  const loadMyBlogs = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage('');

    try {
      const response = await fetchMyBlogs();
      setMyPosts(response.data?.blogs || []);
    } catch (error) {
      if (error.status === 401) {
        onSessionExpired?.();
        return;
      }
      setErrorMessage(error.message || 'Unable to load your blog posts.');
    } finally {
      setIsLoading(false);
    }
  }, [onSessionExpired]);

  useEffect(() => {
    loadMyBlogs();
  }, [loadMyBlogs]);

  // Close delete confirmation dialog on Escape key
  useEffect(() => {
    if (!blogPendingDelete || isDeleting) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setBlogPendingDelete(null);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [blogPendingDelete, isDeleting]);

  const handleLogoutClick = async () => {
    setIsLoggingOut(true);
    try {
      await onLogout?.();
      navigate('/login', { replace: true });
    } finally {
      setIsLoggingOut(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!blogPendingDelete) return;

    setIsDeleting(true);
    setActionError('');
    setActionSuccess('');

    try {
      const deletedId = blogPendingDelete.id;
      const deletedTitle = blogPendingDelete.title;
      const response = await deleteBlogPost(deletedId);
      setMyPosts((prev) => prev.filter((post) => post.id !== deletedId));
      onSyncDeletePost?.(deletedId);
      setBlogPendingDelete(null);
      setActionSuccess(
        response.message || `"${deletedTitle}" has been deleted successfully.`
      );
    } catch (error) {
      setBlogPendingDelete(null);
      if (error.status === 401) {
        onSessionExpired?.();
        return;
      }
      setActionError(error.message || 'Failed to delete blog post.');
    } finally {
      setIsDeleting(false);
    }
  };

  const summary = summarizeBlogData(myPosts);

  const summaryItems = [
    { label: 'My Total Articles', value: summary.totalPosts },
    { label: 'Published Posts', value: summary.publishedCount },
    { label: 'Author Account', value: authUser?.fullName || 'Author' },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
      {/* Dashboard Header & User Profile Section */}
      <section
        aria-labelledby="dashboard-heading"
        className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-center"
      >
        <div>
          <h1
            id="dashboard-heading"
            className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl"
          >
            Dashboard
          </h1>
          <p className="mt-1.5 text-sm text-slate-600 sm:text-base">
            Manage your published blog articles and view your account profile.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            to="/create-blog"
            className="btn-primary inline-flex min-h-[44px] items-center justify-center rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-all duration-150 hover:bg-blue-700"
          >
            + Create Blog
          </Link>
          <button
            type="button"
            disabled={isLoggingOut}
            onClick={handleLogoutClick}
            className="btn-secondary inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isLoggingOut ? 'Logging out...' : 'Logout'}
          </button>
        </div>
      </section>

      {/* Authenticated User Profile Card */}
      {authUser && (
        <section
          aria-labelledby="profile-heading"
          className="mt-6 rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
        >
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <h2
                id="profile-heading"
                className="text-xs font-semibold tracking-wide text-slate-500 uppercase"
              >
                Profile Information
              </h2>
              <p className="mt-1 text-base font-bold text-slate-900">{authUser.fullName}</p>
              <p className="text-sm text-slate-600">{authUser.email}</p>
            </div>
            <span className="inline-flex w-fit items-center rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
              Authenticated Session
            </span>
          </div>
        </section>
      )}

      {/* Blog Summary Cards */}
      <section aria-label="Blog summary" className="mt-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {summaryItems.map((item) => (
            <div
              key={item.label}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
                {item.label}
              </p>
              <p className="mt-2 truncate text-2xl font-bold text-slate-900 sm:text-3xl">
                {item.value}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Logged-in User's Blog Articles */}
      <section aria-labelledby="dashboard-posts-heading" className="mt-10">
        <div className="mb-5 flex items-center justify-between">
          <h2 id="dashboard-posts-heading" className="text-lg font-bold text-slate-900 sm:text-xl">
            My Blog Articles ({myPosts.length})
          </h2>
        </div>

        {actionSuccess && (
          <div
            role="status"
            className="mb-5 rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-sm font-medium text-emerald-800"
          >
            {actionSuccess}
          </div>
        )}

        {actionError && (
          <div
            role="alert"
            className="mb-5 rounded-lg border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-700"
          >
            {actionError}
          </div>
        )}

        {isLoading ? (
          <div
            role="status"
            className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-600 shadow-sm"
          >
            Loading your blog articles...
          </div>
        ) : errorMessage ? (
          <div
            role="alert"
            className="flex flex-col items-center justify-between gap-4 rounded-xl border border-red-200 bg-red-50 p-6 text-sm text-red-700 sm:flex-row"
          >
            <p className="font-medium">{errorMessage}</p>
            <button
              type="button"
              onClick={loadMyBlogs}
              className="inline-flex min-h-[40px] cursor-pointer items-center justify-center rounded-lg border border-red-300 bg-white px-4 py-2 text-xs font-semibold text-red-700 transition-colors hover:bg-red-100"
            >
              Try Again
            </button>
          </div>
        ) : myPosts.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white p-8 text-center shadow-sm">
            <p className="text-base font-semibold text-slate-900">
              You have not published any blog articles yet.
            </p>
            <p className="mt-1.5 text-sm text-slate-600">
              Create your first article to manage and share it from your dashboard.
            </p>
            <Link
              to="/create-blog"
              className="btn-primary mt-5 inline-flex min-h-[42px] items-center justify-center rounded-lg bg-blue-600 px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue-700"
            >
              Create Blog
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {myPosts.map((post) => (
              <article
                key={post.id}
                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 shadow-sm transition-all duration-200 hover:border-blue-200 hover:shadow-md"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700">
                      {post.category}
                    </span>
                    <span className="inline-flex items-center rounded-md bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700">
                      {post.status}
                    </span>
                  </div>

                  <h3 className="mt-3.5 text-lg font-semibold leading-snug text-slate-900">
                    <Link
                      to={`/blogs/${post.id}`}
                      className="transition-colors duration-150 hover:text-blue-600"
                    >
                      {post.title}
                    </Link>
                  </h3>

                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{post.excerpt}</p>
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 text-xs text-slate-500">
                  <span className="font-medium text-slate-700">
                    By {post.author} &middot; {post.date}
                  </span>

                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      to={`/edit-blog/${post.id}`}
                      className="inline-flex min-h-[32px] items-center justify-center rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900"
                    >
                      Edit
                    </Link>
                    <button
                      type="button"
                      onClick={() => {
                        setActionError('');
                        setActionSuccess('');
                        setBlogPendingDelete(post);
                      }}
                      className="inline-flex min-h-[32px] cursor-pointer items-center justify-center rounded-md border border-red-200 bg-red-50 px-2.5 py-1 text-xs font-semibold text-red-700 transition-colors hover:bg-red-100"
                    >
                      Delete
                    </button>
                    <Link
                      to={`/blogs/${post.id}`}
                      className="font-semibold text-blue-600 transition-colors hover:text-blue-700"
                    >
                      Read article &rarr;
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Delete Confirmation Dialog */}
      {blogPendingDelete && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-dialog-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 px-4"
        >
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <h2 id="delete-dialog-title" className="text-lg font-bold text-slate-900">
              Delete Blog Post?
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Are you sure you want to delete{' '}
              <strong className="font-semibold text-slate-900">
                &ldquo;{blogPendingDelete.title}&rdquo;
              </strong>
              ? This action cannot be undone.
            </p>

            <div className="mt-6 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => setBlogPendingDelete(null)}
                className="btn-secondary inline-flex min-h-[40px] cursor-pointer items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isDeleting}
                onClick={handleConfirmDelete}
                className="inline-flex min-h-[40px] cursor-pointer items-center justify-center rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isDeleting ? 'Deleting...' : 'Confirm Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
