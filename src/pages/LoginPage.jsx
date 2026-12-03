import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import FormField from '../components/FormField';
import { validateLoginForm } from '../utils/validation';

export default function LoginPage() {
  const [formValues, setFormValues] = useState({
    email: '',
    password: '',
  });
  const [errors, setErrors] = useState({});
  const [isSubmitted, setIsSubmitted] = useState(false);
  const formRef = useRef(null);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormValues((prev) => ({ ...prev, [name]: value }));

    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
    if (isSubmitted) {
      setIsSubmitted(false);
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const validationErrors = validateLoginForm(formValues);
    const errorKeys = Object.keys(validationErrors);

    if (errorKeys.length > 0) {
      setErrors(validationErrors);
      setIsSubmitted(false);

      // Focus first invalid form input (DOM fundamentals)
      const firstInvalidInput = formRef.current?.querySelector(`[name="${errorKeys[0]}"]`);
      firstInvalidInput?.focus();
      return;
    }

    setErrors({});
    setIsSubmitted(true);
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

        {isSubmitted && (
          <div
            role="status"
            className="mt-6 rounded-lg border border-emerald-200 bg-emerald-50 p-3.5 text-sm text-emerald-800"
          >
            <p className="font-semibold">Login form validated successfully.</p>
            <p className="mt-1 text-xs text-emerald-700">
              This is a frontend-only interface.{' '}
              <Link to="/dashboard" className="font-semibold underline hover:text-emerald-900">
                Go to Dashboard
              </Link>
              .
            </p>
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
            className="btn-primary mt-1 flex min-h-[44px] w-full cursor-pointer items-center justify-center rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-all duration-150 hover:bg-blue-700"
          >
            Login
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
