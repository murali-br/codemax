import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import FormField from '../components/FormField';
import { createBlogPost, fetchBlogById, updateBlogPost } from '../utils/api';
import { validateCreateBlogForm } from '../utils/validation';

const INITIAL_BLOG_FORM = {
  title: '',
  content: '',
};

export default function CreateBlogPage({
  authUser,
  onAddPost,
  onUpdatePost,
  onSessionExpired,
}) {
  const { id } = useParams();
  const isEditMode = Boolean(id);

  const [formValues, setFormValues] = useState(INITIAL_BLOG_FORM);
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [savedBlog, setSavedBlog] = useState(null);
  const [isLoadingInitial, setIsLoadingInitial] = useState(isEditMode);
  const [loadError, setLoadError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const formRef = useRef(null);

  useEffect(() => {
    let isMounted = true;

    if (!isEditMode) {
      setFormValues(INITIAL_BLOG_FORM);
      setErrors({});
      setApiError('');
      setSavedBlog(null);
      setLoadError('');
      setIsLoadingInitial(false);
      return undefined;
    }

    async function loadBlogForEdit() {
      setIsLoadingInitial(true);
      setLoadError('');
      setApiError('');
      setSavedBlog(null);
      setErrors({});

      try {
        const response = await fetchBlogById(id);
        const blog = response.data?.blog;

        if (!isMounted) return;

        if (!blog) {
          setLoadError('Blog post not found.');
          return;
        }

        if (!authUser?.id || blog.authorId !== authUser.id) {
          setLoadError('You are not authorized to edit this blog post.');
          return;
        }

        setFormValues({
          title: blog.title,
          content: blog.content,
        });
      } catch (error) {
        if (isMounted) {
          setLoadError(error.message || 'Unable to load blog post for editing.');
        }
      } finally {
        if (isMounted) {
          setIsLoadingInitial(false);
        }
      }
    }

    loadBlogForEdit();
    return () => {
      isMounted = false;
    };
  }, [id, isEditMode, authUser?.id]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormValues((prev) => ({ ...prev, [name]: value }));

    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
    if (apiError) {
      setApiError('');
    }
    if (savedBlog) {
      setSavedBlog(null);
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const validationErrors = validateCreateBlogForm(formValues);
    const errorKeys = Object.keys(validationErrors);

    if (errorKeys.length > 0) {
      setErrors(validationErrors);
      setApiError('');
      setSavedBlog(null);

      const firstInvalidInput = formRef.current?.querySelector(`[name="${errorKeys[0]}"]`);
      firstInvalidInput?.focus();
      return;
    }

    const cleanTitle = formValues.title.trim();
    const cleanContent = formValues.content.trim();

    setErrors({});
    setApiError('');
    setSavedBlog(null);
    setIsSubmitting(true);

    try {
      if (isEditMode) {
        const response = await updateBlogPost(id, {
          title: cleanTitle,
          content: cleanContent,
        });
        const updatedBlog = response.data?.blog;
        if (updatedBlog) {
          onUpdatePost?.(updatedBlog);
          setFormValues({
            title: updatedBlog.title,
            content: updatedBlog.content,
          });
        }
        setSavedBlog(updatedBlog || { id, title: cleanTitle });
      } else {
        const response = await createBlogPost({
          title: cleanTitle,
          content: cleanContent,
        });
        const createdBlog = response.data?.blog;
        if (createdBlog) {
          onAddPost?.(createdBlog);
        }
        setSavedBlog(createdBlog || { title: cleanTitle });
        setFormValues(INITIAL_BLOG_FORM);
      }
    } catch (error) {
      if (error.status === 401) {
        onSessionExpired?.();
        return;
      }
      if (error.errors && Object.keys(error.errors).length > 0) {
        setErrors(error.errors);
      }
      setApiError(
        error.message ||
          (isEditMode ? 'Failed to update blog post.' : 'Failed to publish blog post.')
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const headingText = isEditMode ? 'Edit Blog' : 'Create Blog';
  const subtitleText = isEditMode
    ? 'Update your blog title and content below.'
    : 'Write your blog title and content below and publish it to your blog workspace.';
  const submitLabel = isEditMode
    ? isSubmitting
      ? 'Updating...'
      : 'Update Blog'
    : isSubmitting
      ? 'Publishing...'
      : 'Publish';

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
            {headingText}
          </h1>
          <p className="mt-2 text-sm text-slate-600 sm:text-base">{subtitleText}</p>
        </div>

        {isLoadingInitial ? (
          <div
            role="status"
            className="mt-6 rounded-lg border border-slate-200 bg-slate-50 p-6 text-center text-sm text-slate-600"
          >
            Loading blog post details...
          </div>
        ) : loadError ? (
          <div
            role="alert"
            className="mt-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700"
          >
            <p className="font-medium">{loadError}</p>
            <div className="mt-3">
              <Link
                to="/dashboard"
                className="font-semibold text-red-700 underline hover:text-red-900"
              >
                Back to Dashboard
              </Link>
            </div>
          </div>
        ) : (
          <>
            {savedBlog && (
              <div
                role="status"
                className="mt-6 rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800"
              >
                <p className="font-semibold">
                  &ldquo;{savedBlog.title}&rdquo; has been{' '}
                  {isEditMode ? 'updated' : 'published'} successfully.
                </p>
                <p className="mt-1 text-xs text-emerald-700">
                  {savedBlog.id && (
                    <>
                      <Link
                        to={`/blogs/${savedBlog.id}`}
                        className="font-semibold underline hover:text-emerald-900"
                      >
                        View Blog Details
                      </Link>
                      {' · '}
                    </>
                  )}
                  <Link
                    to="/dashboard"
                    className="font-semibold underline hover:text-emerald-900"
                  >
                    Dashboard
                  </Link>
                  {' · '}
                  <Link to="/" className="font-semibold underline hover:text-emerald-900">
                    Home Page
                  </Link>
                </p>
              </div>
            )}

            {apiError && (
              <div
                role="alert"
                className="mt-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700"
              >
                <p className="font-medium">{apiError}</p>
              </div>
            )}

            <form
              ref={formRef}
              onSubmit={handleSubmit}
              noValidate
              className="mt-6 flex flex-col gap-6"
            >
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
                  disabled={isSubmitting}
                  className="btn-primary inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-lg bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition-all duration-150 hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {submitLabel}
                </button>
              </div>
            </form>
          </>
        )}
      </div>
    </section>
  );
}
