import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import FormField from '../components/FormField';
import { validateCreateBlogForm } from '../utils/validation';

const INITIAL_BLOG_FORM = {
  title: '',
  content: '',
};

export default function CreateBlogPage({ onAddPost }) {
  const [formValues, setFormValues] = useState(INITIAL_BLOG_FORM);
  const [errors, setErrors] = useState({});
  const [publishedTitle, setPublishedTitle] = useState('');
  const formRef = useRef(null);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormValues((prev) => ({ ...prev, [name]: value }));

    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
    if (publishedTitle) {
      setPublishedTitle('');
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const validationErrors = validateCreateBlogForm(formValues);
    const errorKeys = Object.keys(validationErrors);

    if (errorKeys.length > 0) {
      setErrors(validationErrors);
      setPublishedTitle('');

      const firstInvalidInput = formRef.current?.querySelector(`[name="${errorKeys[0]}"]`);
      firstInvalidInput?.focus();
      return;
    }

    const cleanTitle = formValues.title.trim();
    const cleanContent = formValues.content.trim();

    onAddPost({
      title: cleanTitle,
      content: cleanContent,
    });

    setErrors({});
    setPublishedTitle(cleanTitle);
    setFormValues(INITIAL_BLOG_FORM);
  };

  return (
    <section
      aria-labelledby="create-blog-heading"
      className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8"
    >
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="border-b border-slate-100 pb-6">
          <h1
            id="create-blog-heading"
            className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl"
          >
            Create Blog
          </h1>
          <p className="mt-2 text-sm text-slate-600 sm:text-base">
            Write your blog title and content below to preview publishing in the frontend
            interface.
          </p>
        </div>

        {publishedTitle && (
          <div
            role="status"
            className="mt-6 rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800"
          >
            <p className="font-semibold">
              &ldquo;{publishedTitle}&rdquo; has been prepared in this frontend session.
            </p>
            <p className="mt-1 text-xs text-emerald-700">
              View it on the{' '}
              <Link to="/dashboard" className="font-semibold underline hover:text-emerald-900">
                Dashboard
              </Link>{' '}
              or{' '}
              <Link to="/" className="font-semibold underline hover:text-emerald-900">
                Home Page
              </Link>
              .
            </p>
          </div>
        )}

        <form ref={formRef} onSubmit={handleSubmit} noValidate className="mt-6 flex flex-col gap-6">
          <FormField
            id="blog-title"
            name="title"
            label="Blog Title"
            type="text"
            value={formValues.title}
            onChange={handleChange}
            placeholder="Enter a clear, compelling blog title"
            error={errors.title}
          />

          <FormField
            id="blog-content"
            name="content"
            label="Blog Content"
            as="textarea"
            rows={10}
            value={formValues.content}
            onChange={handleChange}
            placeholder="Write your article content here..."
            error={errors.content}
          />

          <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:items-center sm:justify-end">
            <Link
              to="/dashboard"
              className="btn-secondary inline-flex min-h-[44px] items-center justify-center rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50"
            >
              Back to Dashboard
            </Link>
            <button
              type="submit"
              className="btn-primary inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-lg bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition-all duration-150 hover:bg-blue-700"
            >
              Publish
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}
