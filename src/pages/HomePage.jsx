import { Link } from 'react-router-dom';
import BlogCard from '../components/BlogCard';

export default function HomePage({ posts }) {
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
                Browse curated articles on semantic web structure, responsive design, and JavaScript
                fundamentals.
              </p>
            </div>
            <Link
              to="/dashboard"
              className="text-sm font-semibold text-blue-600 transition-colors hover:text-blue-700"
            >
              View all in Dashboard &rarr;
            </Link>
          </div>

          <div className="blog-grid mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {posts.map((post) => (
              <BlogCard key={post.id} post={post} />
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
