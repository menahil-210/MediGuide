import { Save } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { updateHealthProfile } from '../features/auth/authSlice';

const bloodTypes = ['', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

function joinList(items) {
  return Array.isArray(items) ? items.join(', ') : '';
}

function splitList(value) {
  return value
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

export default function HealthProfilePage() {
  const dispatch = useDispatch();
  const { user, status, error } = useSelector((state) => state.auth);
  const [saved, setSaved] = useState(false);

  const initialForm = useMemo(
    () => {
      const profile = user?.healthProfile || {};

      return {
        age: profile.age || '',
        weight: profile.weight || '',
        bloodType: profile.bloodType || '',
        allergies: joinList(profile.allergies),
        chronicConditions: joinList(profile.chronicConditions),
        currentMedicines: joinList(profile.currentMedicines),
        emergencyContactName: profile.emergencyContact?.name || '',
        emergencyContactPhone: profile.emergencyContact?.phone || '',
        emergencyContactRelationship: profile.emergencyContact?.relationship || '',
      };
    },
    [user],
  );

  const [form, setForm] = useState(initialForm);

  function updateField(event) {
    setSaved(false);
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const payload = {
      age: form.age,
      weight: form.weight,
      bloodType: form.bloodType,
      allergies: splitList(form.allergies),
      chronicConditions: splitList(form.chronicConditions),
      currentMedicines: splitList(form.currentMedicines),
      emergencyContact: {
        name: form.emergencyContactName,
        phone: form.emergencyContactPhone,
        relationship: form.emergencyContactRelationship,
      },
    };

    const result = await dispatch(updateHealthProfile(payload));
    if (updateHealthProfile.fulfilled.match(result)) {
      setSaved(true);
    }
  }

  return (
    <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-soft dark:border-slate-800 dark:bg-slate-900">
      <div className="flex flex-col justify-between gap-3 border-b border-slate-100 pb-5 dark:border-slate-800 md:flex-row md:items-center">
        <div>
          <p className="text-sm font-semibold text-primary-700 dark:text-primary-100">
            Health profile
          </p>
          <h1 className="mt-1 text-2xl font-bold">Medical safety details</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500 dark:text-slate-400">
            This profile powers allergy checks, medicine interaction warnings, reminders, and reports.
          </p>
        </div>
        <p className="rounded-md bg-slate-100 px-3 py-2 text-sm font-semibold capitalize text-slate-600 dark:bg-slate-800 dark:text-slate-200">
          {user?.role || 'patient'}
        </p>
      </div>

      <form className="mt-6 grid gap-5" onSubmit={handleSubmit}>
        <div className="grid gap-4 md:grid-cols-3">
          <label className="block">
            <span className="text-sm font-medium">Age</span>
            <input
              className="mt-1 h-11 w-full rounded-md border border-slate-200 px-3 text-sm outline-none focus:border-primary-500 dark:border-slate-700 dark:bg-slate-800"
              type="number"
              min="0"
              name="age"
              value={form.age}
              onChange={updateField}
            />
          </label>
          <label className="block">
            <span className="text-sm font-medium">Weight</span>
            <input
              className="mt-1 h-11 w-full rounded-md border border-slate-200 px-3 text-sm outline-none focus:border-primary-500 dark:border-slate-700 dark:bg-slate-800"
              type="number"
              min="0"
              name="weight"
              value={form.weight}
              onChange={updateField}
              placeholder="kg"
            />
          </label>
          <label className="block">
            <span className="text-sm font-medium">Blood type</span>
            <select
              className="mt-1 h-11 w-full rounded-md border border-slate-200 px-3 text-sm outline-none focus:border-primary-500 dark:border-slate-700 dark:bg-slate-800"
              name="bloodType"
              value={form.bloodType}
              onChange={updateField}
            >
              {bloodTypes.map((type) => (
                <option key={type || 'empty'} value={type}>
                  {type || 'Select'}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <label className="block">
            <span className="text-sm font-medium">Allergies</span>
            <textarea
              className="mt-1 min-h-28 w-full rounded-md border border-slate-200 px-3 py-2 text-sm outline-none focus:border-primary-500 dark:border-slate-700 dark:bg-slate-800"
              name="allergies"
              value={form.allergies}
              onChange={updateField}
              placeholder="Penicillin, peanuts"
            />
          </label>
          <label className="block">
            <span className="text-sm font-medium">Chronic conditions</span>
            <textarea
              className="mt-1 min-h-28 w-full rounded-md border border-slate-200 px-3 py-2 text-sm outline-none focus:border-primary-500 dark:border-slate-700 dark:bg-slate-800"
              name="chronicConditions"
              value={form.chronicConditions}
              onChange={updateField}
              placeholder="Diabetes, hypertension"
            />
          </label>
          <label className="block">
            <span className="text-sm font-medium">Current medicines</span>
            <textarea
              className="mt-1 min-h-28 w-full rounded-md border border-slate-200 px-3 py-2 text-sm outline-none focus:border-primary-500 dark:border-slate-700 dark:bg-slate-800"
              name="currentMedicines"
              value={form.currentMedicines}
              onChange={updateField}
              placeholder="Metformin, atorvastatin"
            />
          </label>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <label className="block">
            <span className="text-sm font-medium">Emergency contact</span>
            <input
              className="mt-1 h-11 w-full rounded-md border border-slate-200 px-3 text-sm outline-none focus:border-primary-500 dark:border-slate-700 dark:bg-slate-800"
              name="emergencyContactName"
              value={form.emergencyContactName}
              onChange={updateField}
              placeholder="Contact name"
            />
          </label>
          <label className="block">
            <span className="text-sm font-medium">Phone</span>
            <input
              className="mt-1 h-11 w-full rounded-md border border-slate-200 px-3 text-sm outline-none focus:border-primary-500 dark:border-slate-700 dark:bg-slate-800"
              name="emergencyContactPhone"
              value={form.emergencyContactPhone}
              onChange={updateField}
              placeholder="+92..."
            />
          </label>
          <label className="block">
            <span className="text-sm font-medium">Relationship</span>
            <input
              className="mt-1 h-11 w-full rounded-md border border-slate-200 px-3 text-sm outline-none focus:border-primary-500 dark:border-slate-700 dark:bg-slate-800"
              name="emergencyContactRelationship"
              value={form.emergencyContactRelationship}
              onChange={updateField}
              placeholder="Father, spouse, friend"
            />
          </label>
        </div>

        {error && (
          <p className="rounded-md bg-rose-50 px-3 py-2 text-sm text-rose-700 dark:bg-rose-500/10 dark:text-rose-100">
            {error}
          </p>
        )}
        {saved && (
          <p className="rounded-md bg-primary-50 px-3 py-2 text-sm font-medium text-primary-700 dark:bg-primary-500/10 dark:text-primary-100">
            Health profile saved.
          </p>
        )}

        <button
          className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-md bg-primary-600 px-4 text-sm font-semibold text-white hover:bg-primary-700 disabled:cursor-not-allowed disabled:opacity-70 md:w-fit"
          disabled={status === 'saving'}
        >
          <Save size={18} />
          {status === 'saving' ? 'Saving...' : 'Save profile'}
        </button>
      </form>
    </section>
  );
}
