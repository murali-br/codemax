import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { fetchBlogById } from '../utils/api';

export default function BlogDetailsPage() {
  const { id } = useParams();
  const [blog, setBlog] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    let isMounted = true;

    async function loadBlog() {
      setIsLoading(true);
      setErrorMessage('');
      setBlog(null);

      try {
        const response = await fetchBlogById(id);
        if (isMounted) {
          setBlog(response.data?.blog || null);
        }
      } catch (error) {
        if (isMounted) {
          setErrorMessage(error.message || 'Unable to load blog details.');
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    loadBlog();
    return () => {
      isMounted = false;
    };
  }, [id]);

  return (
    <section
      aria-labelledby="blog-details-heading"
      className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8"
    >
      <div className="mb-6 flex flex-wrap items-center gap-4 text-sm">
        <Link
          to="/"
          className="font-semibold text-slate-600 transition-colors hover:text-blue-600"
        >
          &larr; Back to Home
        </Link>
        <span className="text-slate-300" aria-hidden="true">
          /
        </span>
        <Link
          to="/dashboard"
          className="font-semibold text-slate-600 transition-colors hover:text-blue-600"
        >
          Dashboard
        </Link>
      </div>

      {isLoading ? (
        <div
          role="status"
          className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-600 shadow-sm"
        >
          Loading blog article...
        </div>
      ) : errorMessage || !blog ? (
        <div
          role="alert"
          className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-700 shadow-sm sm:p-8"
        >
          <h1 id="blog-details-heading" className="text-xl font-bold text-red-900">
            Unable to Display Blog Post
          </h1>
          <p className="mt-2 font-medium">{errorMessage || 'Blog post not found.'}</p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link
              to="/"
              className="btn-secondary inline-flex min-h-[40px] items-center justify-center rounded-lg border border-red-300 bg-white px-4 py-2 text-xs font-semibold text-red-700 transition-colors hover:bg-red-100"
            >
              Return to Home
            </Link>
            <Link
              to="/dashboard"
              className="btn-primary inline-flex min-h-[40px] items-center justify-center rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-700"
            >
              Go to Dashboard
            </Link>
          </div>
        </div>
      ) : (
        <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10">
          <header className="border-b border-slate-100 pb-6">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="inline-flex items-center rounded-full bg-blue-50 px-2.5 py-1 font-semibold text-blue-700">
                {blog.category}
              </span>
              <span className="text-slate-500">{blog.readTime}</span>
            </div>

            <h1
              id="blog-details-heading"
              className="mt-4 text-2xl font-bold leading-tight tracking-tight text-slate-900 sm:text-3xl lg:text-4xl"
            >
              {blog.title}
            </h1>

            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate-600">
              <span>
                By <strong className="font-semibold text-slate-900">{blog.author}</strong>
              </span>
              <span className="text-slate-300" aria-hidden="true">
                &bull;
              </span>
              <time dateTime={blog.createdAt}>{blog.date}</time>
            </div>
          </header>

          <div className="mt-8 whitespace-pre-line text-base leading-relaxed text-slate-700">
            {blog.content}
          </div>
        </article>
      )}
    </section>
  );
}
