import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import BlogCard from '../components/BlogCard';

export default function HomePage({ posts, isLoading, errorMessage, onRetry }) {
  useEffect(() => {
    onRetry?.();
  }, [onRetry]);

  return (
    <>
      {/* Main Introductory Section */}
      <section className="hero-section border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
          <div className="max-w-3xl">
            <span className="inline-flex items-center rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-semibold tracking-wide text-blue-700">
              Editorial Blog Platform
            </span>
            <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl lg:text-5xl">
              Clear ideas, clean writing, and thoughtful articles in one place.
            </h1>
            <p className="mt-5 text-base leading-relaxed text-slate-600 sm:text-lg">
              Welcome to Inkline—a modern, distraction-free blog application crafted for reading
              curated frontend stories, organizing published posts on your dashboard, and composing
              new articles with ease.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Link
                to="/create-blog"
                className="btn-primary inline-flex min-h-[44px] items-center justify-center rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-all duration-150 hover:bg-blue-700"
              >
                Create a Blog Post
              </Link>
              <Link
                to="/dashboard"
                className="btn-secondary inline-flex min-h-[44px] items-center justify-center rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition-colors duration-150 hover:bg-slate-50 hover:text-slate-900"
              >
                Explore Dashboard
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Blog Content Presentation Section */}
      <section aria-labelledby="featured-articles-heading" className="py-12 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-end">
            <div>
              <h2
                id="featured-articles-heading"
                className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl"
              >
                Recent Articles
              </h2>
              <p className="mt-1.5 text-sm text-slate-600 sm:text-base">
                Browse published articles stored in MongoDB and select any post to read in full.
              </p>
            </div>
            <Link
              to="/dashboard"
              className="text-sm font-semibold text-blue-600 transition-colors hover:text-blue-700"
            >
              View all in Dashboard &rarr;
            </Link>
          </div>

          {isLoading && posts.length === 0 ? (
            <div
              role="status"
              className="mt-8 rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-600 shadow-sm"
            >
              Loading blog articles from the database...
            </div>
          ) : errorMessage ? (
            <div
              role="alert"
              className="mt-8 flex flex-col items-center justify-between gap-4 rounded-xl border border-red-200 bg-red-50 p-6 text-sm text-red-700 sm:flex-row"
            >
              <p className="font-medium">{errorMessage}</p>
              <button
                type="button"
                onClick={onRetry}
                className="inline-flex min-h-[40px] cursor-pointer items-center justify-center rounded-lg border border-red-300 bg-white px-4 py-2 text-xs font-semibold text-red-700 transition-colors hover:bg-red-100"
              >
                Try Again
              </button>
            </div>
          ) : posts.length === 0 ? (
            <div className="mt-8 rounded-xl border border-slate-200 bg-white p-8 text-center shadow-sm">
              <p className="text-base font-semibold text-slate-900">No blog posts published yet.</p>
              <p className="mt-1.5 text-sm text-slate-600">
                Create an account or log in to publish the first blog article.
              </p>
              <Link
                to="/create-blog"
                className="btn-primary mt-5 inline-flex min-h-[42px] items-center justify-center rounded-lg bg-blue-600 px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue-700"
              >
                Create Blog
              </Link>
            </div>
          ) : (
            <div className="blog-grid mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {posts.map((post) => (
                <BlogCard key={post.id} post={post} />
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
