import { useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import FormField from '../components/FormField';
import { loginUser } from '../utils/api';
import { validateLoginForm } from '../utils/validation';

export default function LoginPage({ onLoginSuccess }) {
  const [formValues, setFormValues] = useState({
    email: '',
    password: '',
  });
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const formRef = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();

  const redirectPath = location.state?.from?.pathname || '/dashboard';
  const wasRedirectedFromProtectedRoute = Boolean(location.state?.from);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormValues((prev) => ({ ...prev, [name]: value }));

    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
    if (apiError) {
      setApiError('');
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const validationErrors = validateLoginForm(formValues);
    const errorKeys = Object.keys(validationErrors);

    if (errorKeys.length > 0) {
      setErrors(validationErrors);
      setApiError('');

      // Focus first invalid form input (DOM fundamentals)
      const firstInvalidInput = formRef.current?.querySelector(`[name="${errorKeys[0]}"]`);
      firstInvalidInput?.focus();
      return;
    }

    setErrors({});
    setApiError('');
    setIsSubmitting(true);

    try {
      const response = await loginUser({
        email: formValues.email.trim(),
        password: formValues.password,
      });

      onLoginSuccess?.(response.data?.user || null);
      navigate(redirectPath, { replace: true });
    } catch (error) {
      if (error.errors && Object.keys(error.errors).length > 0) {
        setErrors(error.errors);
      }
      setApiError(error.message || 'Invalid email or password.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section
      aria-labelledby="login-heading"
      className="mx-auto flex max-w-6xl flex-col items-center px-4 py-12 sm:px-6 sm:py-16 lg:px-8"
    >
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="text-center">
          <h1 id="login-heading" className="text-2xl font-bold tracking-tight text-slate-900">
            Login
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Enter your email and password to access your Inkline workspace.
          </p>
        </div>

        {wasRedirectedFromProtectedRoute && !apiError && (
          <div
            role="status"
            className="mt-6 rounded-lg border border-blue-200 bg-blue-50 p-3.5 text-sm text-blue-800"
          >
            Please log in to access private dashboard and blog creation pages.
          </div>
        )}

        {apiError && (
          <div
            role="alert"
            className="mt-6 rounded-lg border border-red-200 bg-red-50 p-3.5 text-sm text-red-700"
          >
            <p className="font-medium">{apiError}</p>
          </div>
        )}

        <form ref={formRef} onSubmit={handleSubmit} noValidate className="mt-6 flex flex-col gap-5">
          <FormField
            id="login-email"
            name="email"
            label="Email Address"
            type="email"
            value={formValues.email}
            onChange={handleChange}
            placeholder="you@example.com"
            autoComplete="email"
            error={errors.email}
          />

          <FormField
            id="login-password"
            name="password"
            label="Password"
            type="password"
            value={formValues.password}
            onChange={handleChange}
            placeholder="Enter your password"
            autoComplete="current-password"
            error={errors.password}
          />

          <button
            type="submit"
            disabled={isSubmitting}
            className="btn-primary mt-1 flex min-h-[44px] w-full cursor-pointer items-center justify-center rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-all duration-150 hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? 'Logging in...' : 'Login'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-600">
          Don&apos;t have an account?{' '}
          <Link to="/register" className="font-semibold text-blue-600 hover:text-blue-700">
            Register
          </Link>
        </p>
      </div>
    </section>
  );
}
