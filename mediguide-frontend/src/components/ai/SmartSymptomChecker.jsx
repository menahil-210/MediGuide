import { Brain, Stethoscope } from 'lucide-react';
import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { runSymptomCheck } from '../../features/ai/aiSlice';

export default function SmartSymptomChecker() {
  const dispatch = useDispatch();
  const { symptomResults, symptomSource, disclaimer, status, error } = useSelector(
    (state) => state.ai,
  );
  const [symptoms, setSymptoms] = useState('');

  function handleSubmit(event) {
    event.preventDefault();
    dispatch(runSymptomCheck(symptoms));
  }

  return (
    <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-soft dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-center gap-3">
        <div className="grid h-11 w-11 place-items-center rounded-lg bg-primary-600 text-white">
          <Stethoscope size={21} />
        </div>
        <div>
          <p className="text-sm font-semibold text-primary-700 dark:text-primary-100">
            HuggingFace zero-shot AI
          </p>
          <h1 className="text-2xl font-bold">Smart Symptom Checker</h1>
        </div>
      </div>

      <form className="mt-5 space-y-4" onSubmit={handleSubmit}>
        <textarea
          className="min-h-36 w-full rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-sm leading-6 outline-none focus:border-primary-500 focus:bg-white dark:border-slate-700 dark:bg-slate-800"
          value={symptoms}
          onChange={(event) => setSymptoms(event.target.value)}
          placeholder="Example: fever, sore throat, body aches, cough for two days"
          required
        />
        {error && (
          <p className="rounded-md bg-rose-50 px-3 py-2 text-sm text-rose-700 dark:bg-rose-500/10 dark:text-rose-100">
            {error}
          </p>
        )}
        <button
          className="inline-flex h-11 items-center justify-center gap-2 rounded-md bg-primary-600 px-4 text-sm font-semibold text-white hover:bg-primary-700 disabled:cursor-not-allowed disabled:opacity-70"
          disabled={status === 'loading'}
        >
          <Brain size={18} />
          {status === 'loading' ? 'Checking symptoms...' : 'Check symptoms'}
        </button>
      </form>

      {symptomResults.length > 0 && (
        <div className="mt-5 space-y-3">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-lg font-bold">Possible categories</h2>
            <span className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-200">
              {symptomSource}
            </span>
          </div>
          {symptomResults.slice(0, 3).map((result) => (
            <div
              className="grid gap-2 rounded-lg border border-slate-200 p-3 dark:border-slate-800 sm:grid-cols-[130px_1fr_70px]"
              key={result.condition}
            >
              <p className="font-bold capitalize">{result.condition}</p>
              <div className="h-2 self-center rounded-full bg-slate-100 dark:bg-slate-800">
                <div
                  className="h-2 rounded-full bg-primary-600"
                  style={{ width: `${Math.max(result.confidence, 8)}%` }}
                />
              </div>
              <p className="text-sm font-bold text-primary-700 dark:text-primary-100">
                {result.confidence}%
              </p>
            </div>
          ))}
          <p className="rounded-md bg-amber-50 px-3 py-2 text-sm font-medium text-amber-800 dark:bg-amber-500/10 dark:text-amber-100">
            {disclaimer || 'This is not a diagnosis. Please consult a doctor for medical advice.'}
          </p>
        </div>
      )}
    </section>
  );
}
