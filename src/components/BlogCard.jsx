import { Link } from 'react-router-dom';

function getAuthorInitials(name) {
  const parts = String(name || 'Author')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) {
    return 'AU';
  }
  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export default function BlogCard({ post }) {
  return (
    <article className="blog-card flex h-full flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-md">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="inline-flex items-center rounded-full bg-blue-50 px-2.5 py-1 font-semibold text-blue-700">
            {post.category}
          </span>
          <span className="text-slate-500">
            {post.date} &middot; {post.readTime}
          </span>
        </div>

        <h3 className="mt-4 text-lg font-semibold leading-snug text-slate-900">
          <Link
            to={`/blogs/${post.id}`}
            className="transition-colors duration-150 hover:text-blue-600"
          >
            {post.title}
          </Link>
        </h3>

        <p className="mt-2.5 text-sm leading-relaxed text-slate-600">{post.excerpt}</p>
      </div>

      <div className="mt-6 flex items-center justify-between gap-3 border-t border-slate-100 pt-4">
        <div className="flex items-center gap-2.5">
          <span
            aria-hidden="true"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-xs font-semibold text-slate-700"
          >
            {getAuthorInitials(post.author)}
          </span>
          <span className="text-sm font-medium text-slate-800">{post.author}</span>
        </div>

        <Link
          to={`/blogs/${post.id}`}
          className="text-xs font-semibold text-blue-600 transition-colors hover:text-blue-700"
        >
          Read article &rarr;
        </Link>
      </div>
    </article>
  );
}
