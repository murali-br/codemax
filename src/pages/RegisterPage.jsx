import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import FormField from '../components/FormField';
import { validateRegisterForm } from '../utils/validation';

const INITIAL_FORM_STATE = {
  fullName: '',
  email: '',
  password: '',
  confirmPassword: '',
};

export default function RegisterPage() {
  const [formValues, setFormValues] = useState(INITIAL_FORM_STATE);
  const [errors, setErrors] = useState({});
  const [isRegistered, setIsRegistered] = useState(false);
  const formRef = useRef(null);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormValues((prev) => ({ ...prev, [name]: value }));

    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
    if (isRegistered) {
      setIsRegistered(false);
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const validationErrors = validateRegisterForm(formValues);
    const errorKeys = Object.keys(validationErrors);

    if (errorKeys.length > 0) {
      setErrors(validationErrors);
      setIsRegistered(false);

      const firstInvalidInput = formRef.current?.querySelector(`[name="${errorKeys[0]}"]`);
      firstInvalidInput?.focus();
      return;
    }

    setErrors({});
    setIsRegistered(true);
    setFormValues(INITIAL_FORM_STATE);
  };

  return (
    <section
      aria-labelledby="register-heading"
      className="mx-auto flex max-w-6xl flex-col items-center px-4 py-12 sm:px-6 sm:py-16 lg:px-8"
    >
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="text-center">
          <h1 id="register-heading" className="text-2xl font-bold tracking-tight text-slate-900">
            Create an Account
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Register to start writing and organizing articles on Inkline.
          </p>
        </div>

        {isRegistered && (
          <div
            role="status"
            className="mt-6 rounded-lg border border-emerald-200 bg-emerald-50 p-3.5 text-sm text-emerald-800"
          >
            <p className="font-semibold">Registration validated successfully.</p>
            <p className="mt-1 text-xs text-emerald-700">
              This is a frontend-only form preview.{' '}
              <Link to="/login" className="font-semibold underline hover:text-emerald-900">
                Proceed to Login
              </Link>
              .
            </p>
          </div>
        )}

        <form ref={formRef} onSubmit={handleSubmit} noValidate className="mt-6 flex flex-col gap-5">
          <FormField
            id="register-full-name"
            name="fullName"
            label="Full Name"
            type="text"
            value={formValues.fullName}
            onChange={handleChange}
            placeholder="Alex Morgan"
            autoComplete="name"
            error={errors.fullName}
          />

          <FormField
            id="register-email"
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
            id="register-password"
            name="password"
            label="Password"
            type="password"
            value={formValues.password}
            onChange={handleChange}
            placeholder="Enter password"
            autoComplete="new-password"
            error={errors.password}
          />

          <FormField
            id="register-confirm-password"
            name="confirmPassword"
            label="Confirm Password"
            type="password"
            value={formValues.confirmPassword}
            onChange={handleChange}
            placeholder="Re-enter password"
            autoComplete="new-password"
            error={errors.confirmPassword}
          />

          <button
            type="submit"
            className="btn-primary mt-1 flex min-h-[44px] w-full cursor-pointer items-center justify-center rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-all duration-150 hover:bg-blue-700"
          >
            Register
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-600">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-blue-600 hover:text-blue-700">
            Login
          </Link>
        </p>
      </div>
    </section>
  );
}
