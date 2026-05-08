import { UserPlus } from 'lucide-react';
import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { register } from '../features/auth/authSlice';

const roles = ['patient', 'caregiver', 'admin'];

export default function SignupPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { status, error } = useSelector((state) => state.auth);
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'patient',
  });

  function updateField(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const result = await dispatch(register(form));
    if (register.fulfilled.match(result)) {
      navigate('/profile', { replace: true });
    }
  }

  return (
    <section className="mx-auto max-w-xl rounded-lg border border-slate-200 bg-white p-6 shadow-soft dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-center gap-3">
        <div className="grid h-11 w-11 place-items-center rounded-lg bg-primary-600 text-white">
          <UserPlus size={21} />
        </div>
        <div>
          <h1 className="text-2xl font-bold">Create your MediGuide account</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Choose your role and start your health profile.
          </p>
        </div>
      </div>

      <form className="mt-6 grid gap-4" onSubmit={handleSubmit}>
        <label className="block">
          <span className="text-sm font-medium">Full name</span>
          <input
            className="mt-1 h-11 w-full rounded-md border border-slate-200 px-3 text-sm outline-none focus:border-primary-500 dark:border-slate-700 dark:bg-slate-800"
            name="name"
            value={form.name}
            onChange={updateField}
            placeholder="Ayesha Khan"
            required
          />
        </label>

        <label className="block">
          <span className="text-sm font-medium">Email</span>
          <input
            className="mt-1 h-11 w-full rounded-md border border-slate-200 px-3 text-sm outline-none focus:border-primary-500 dark:border-slate-700 dark:bg-slate-800"
            type="email"
            name="email"
            value={form.email}
            onChange={updateField}
            placeholder="name@example.com"
            required
          />
        </label>

        <label className="block">
          <span className="text-sm font-medium">Password</span>
          <input
            className="mt-1 h-11 w-full rounded-md border border-slate-200 px-3 text-sm outline-none focus:border-primary-500 dark:border-slate-700 dark:bg-slate-800"
            type="password"
            name="password"
            minLength={8}
            value={form.password}
            onChange={updateField}
            placeholder="At least 8 characters"
            required
          />
        </label>

        <label className="block">
          <span className="text-sm font-medium">Role</span>
          <select
            className="mt-1 h-11 w-full rounded-md border border-slate-200 px-3 text-sm capitalize outline-none focus:border-primary-500 dark:border-slate-700 dark:bg-slate-800"
            name="role"
            value={form.role}
            onChange={updateField}
          >
            {roles.map((role) => (
              <option key={role} value={role}>
                {role}
              </option>
            ))}
          </select>
        </label>

        {error && (
          <p className="rounded-md bg-rose-50 px-3 py-2 text-sm text-rose-700 dark:bg-rose-500/10 dark:text-rose-100">
            {error}
          </p>
        )}

        <button
          className="h-11 rounded-md bg-primary-600 text-sm font-semibold text-white hover:bg-primary-700 disabled:cursor-not-allowed disabled:opacity-70"
          disabled={status === 'loading'}
        >
          {status === 'loading' ? 'Creating account...' : 'Create account'}
        </button>
      </form>

      <p className="mt-5 text-center text-sm text-slate-500 dark:text-slate-400">
        Already have an account?{' '}
        <Link className="font-semibold text-primary-700 dark:text-primary-100" to="/login">
          Sign in
        </Link>
      </p>
    </section>
  );
}
