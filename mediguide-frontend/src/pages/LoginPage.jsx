import { LockKeyhole, Mail } from 'lucide-react';
import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { login } from '../features/auth/authSlice';

export default function LoginPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { status, error } = useSelector((state) => state.auth);
  const [form, setForm] = useState({ email: '', password: '' });
  const from = location.state?.from?.pathname || '/';

  function updateField(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const result = await dispatch(login(form));
    if (login.fulfilled.match(result)) {
      navigate(from, { replace: true });
    }
  }

  return (
    <section className="mx-auto max-w-md rounded-lg border border-slate-200 bg-white p-6 shadow-soft dark:border-slate-800 dark:bg-slate-900">
      <h1 className="text-2xl font-bold">Welcome back</h1>
      <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
        Sign in to manage medicines, dose reminders, and safety alerts.
      </p>
      <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
        <label className="block">
          <span className="text-sm font-medium">Email</span>
          <div className="relative mt-1">
            <Mail
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              size={18}
            />
            <input
              className="h-11 w-full rounded-md border border-slate-200 pl-10 pr-3 text-sm outline-none focus:border-primary-500 dark:border-slate-700 dark:bg-slate-800"
              type="email"
              name="email"
              value={form.email}
              onChange={updateField}
              placeholder="patient@mediguide.pk"
              required
            />
          </div>
        </label>
        <label className="block">
          <span className="text-sm font-medium">Password</span>
          <div className="relative mt-1">
            <LockKeyhole
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              size={18}
            />
            <input
              className="h-11 w-full rounded-md border border-slate-200 pl-10 pr-3 text-sm outline-none focus:border-primary-500 dark:border-slate-700 dark:bg-slate-800"
              type="password"
              name="password"
              value={form.password}
              onChange={updateField}
              placeholder="Password"
              required
            />
          </div>
        </label>
        {error && (
          <p className="rounded-md bg-rose-50 px-3 py-2 text-sm text-rose-700 dark:bg-rose-500/10 dark:text-rose-100">
            {error}
          </p>
        )}
        <button
          className="h-11 w-full rounded-md bg-primary-600 text-sm font-semibold text-white hover:bg-primary-700 disabled:cursor-not-allowed disabled:opacity-70"
          disabled={status === 'loading'}
        >
          {status === 'loading' ? 'Signing in...' : 'Sign in'}
        </button>
      </form>
      <p className="mt-5 text-center text-sm text-slate-500 dark:text-slate-400">
        New to MediGuide?{' '}
        <Link className="font-semibold text-primary-700 dark:text-primary-100" to="/signup">
          Create an account
        </Link>
      </p>
    </section>
  );
}
