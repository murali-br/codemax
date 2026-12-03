import { Link } from 'react-router-dom';
import { summarizeBlogData } from '../utils/validation';

export default function DashboardPage({ posts }) {
  const summary = summarizeBlogData(posts);

  const summaryItems = [
    { label: 'Total Articles', value: summary.totalPosts },
    { label: 'Published Posts', value: summary.publishedCount },
    { label: 'Contributing Authors', value: summary.authorsCount },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
      {/* Dashboard Header Section */}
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
            Organized overview of available blog articles and publication details.
          </p>
        </div>

        <Link
          to="/create-blog"
          className="btn-primary inline-flex min-h-[44px] items-center justify-center rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-all duration-150 hover:bg-blue-700"
        >
          + Create Blog
        </Link>
      </section>

      {/* Blog Summary Cards */}
      <section aria-label="Blog summary" className="mt-8">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {summaryItems.map((item) => (
            <div
              key={item.label}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
                {item.label}
              </p>
              <p className="mt-2 text-3xl font-bold text-slate-900">{item.value}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Blog Information Presentation */}
      <section aria-labelledby="dashboard-posts-heading" className="mt-10">
        <div className="mb-5 flex items-center justify-between">
          <h2 id="dashboard-posts-heading" className="text-lg font-bold text-slate-900 sm:text-xl">
            Blog Articles ({posts.length})
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {posts.map((post) => (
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
                  {post.title}
                </h3>

                <p className="mt-2 text-sm leading-relaxed text-slate-600">{post.content}</p>
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-4 text-xs text-slate-500">
                <span className="font-medium text-slate-700">By {post.author}</span>
                <span>
                  {post.date} &middot; {post.readTime}
                </span>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
