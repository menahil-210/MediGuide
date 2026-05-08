import { ShieldAlert, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import {
  removeFromCabinet,
  runInteractionCheck,
} from '../features/medicines/medicinesSlice';

const severityStyles = {
  Safe: 'bg-primary-50 text-primary-700 dark:bg-primary-500/10 dark:text-primary-100',
  Minor: 'bg-sky-50 text-sky-700 dark:bg-sky-500/10 dark:text-sky-100',
  Moderate: 'bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-100',
  Major: 'bg-orange-50 text-orange-700 dark:bg-orange-500/10 dark:text-orange-100',
  Contraindicated: 'bg-rose-50 text-rose-700 dark:bg-rose-500/10 dark:text-rose-100',
};

export default function DrugInteractionPage() {
  const dispatch = useDispatch();
  const { cabinet, interactionResult, interactionStatus, error } = useSelector(
    (state) => state.medicines,
  );
  const [selectedIds, setSelectedIds] = useState([]);

  function toggleDrug(id) {
    setSelectedIds((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id],
    );
  }

  function checkSelected() {
    const selectedDrugs = cabinet
      .filter((medicine) => selectedIds.includes(medicine.id))
      .map((medicine) => medicine.name);
    dispatch(runInteractionCheck(selectedDrugs));
  }

  return (
    <div className="space-y-5">
      <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-soft dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center gap-3">
          <div className="grid h-11 w-11 place-items-center rounded-lg bg-primary-600 text-white">
            <ShieldAlert size={21} />
          </div>
          <div>
            <p className="text-sm font-semibold text-primary-700 dark:text-primary-100">
              Local interaction rules
            </p>
            <h1 className="text-2xl font-bold">Drug Interaction Checker</h1>
          </div>
        </div>
      </section>

      <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-soft dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-lg font-bold">Medicine cabinet</h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Select at least two saved medicines.
            </p>
          </div>
          <Link
            className="inline-flex h-10 items-center justify-center rounded-md bg-slate-100 px-3 text-sm font-semibold text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
            to="/drugs"
          >
            Add medicines
          </Link>
        </div>

        {cabinet.length === 0 ? (
          <p className="mt-5 rounded-md bg-slate-50 px-3 py-3 text-sm text-slate-500 dark:bg-slate-800 dark:text-slate-400">
            Your cabinet is empty. Search a medicine and add it to your cabinet first.
          </p>
        ) : (
          <div className="mt-5 grid gap-3 md:grid-cols-2">
            {cabinet.map((medicine) => (
              <label
                className="flex cursor-pointer items-center justify-between gap-3 rounded-lg border border-slate-200 p-4 dark:border-slate-800"
                key={medicine.id}
              >
                <div className="flex min-w-0 items-center gap-3">
                  <input
                    checked={selectedIds.includes(medicine.id)}
                    className="h-4 w-4 accent-primary-600"
                    onChange={() => toggleDrug(medicine.id)}
                    type="checkbox"
                  />
                  <div className="min-w-0">
                    <p className="truncate font-bold">{medicine.name}</p>
                    <p className="truncate text-sm text-slate-500 dark:text-slate-400">
                      {medicine.genericName || medicine.rxOtc}
                    </p>
                  </div>
                </div>
                <button
                  className="grid h-9 w-9 shrink-0 place-items-center rounded-md text-slate-500 hover:bg-rose-50 hover:text-rose-700 dark:hover:bg-rose-500/10 dark:hover:text-rose-100"
                  onClick={(event) => {
                    event.preventDefault();
                    dispatch(removeFromCabinet(medicine.id));
                    setSelectedIds((current) => current.filter((id) => id !== medicine.id));
                  }}
                  type="button"
                  aria-label="Remove medicine"
                >
                  <Trash2 size={17} />
                </button>
              </label>
            ))}
          </div>
        )}

        <button
          className="mt-5 h-11 rounded-md bg-primary-600 px-4 text-sm font-semibold text-white hover:bg-primary-700 disabled:cursor-not-allowed disabled:opacity-70"
          disabled={selectedIds.length < 2 || interactionStatus === 'loading'}
          onClick={checkSelected}
          type="button"
        >
          {interactionStatus === 'loading' ? 'Checking...' : 'Check interactions'}
        </button>
      </section>

      {(interactionResult || error) && (
        <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-soft dark:border-slate-800 dark:bg-slate-900">
          {error ? (
            <p className="rounded-md bg-rose-50 px-3 py-2 text-sm text-rose-700 dark:bg-rose-500/10 dark:text-rose-100">
              {error}
            </p>
          ) : (
            <>
              <div className="flex flex-wrap items-center gap-3">
                <h2 className="text-lg font-bold">Interaction result</h2>
                <span
                  className={`rounded-md px-2.5 py-1 text-xs font-bold ${severityStyles[interactionResult.severity]}`}
                >
                  {interactionResult.severity}
                </span>
              </div>
              <p className="mt-3 text-sm leading-6 text-slate-600 dark:text-slate-300">
                {interactionResult.explanation}
              </p>
              {interactionResult.interactions.length > 0 && (
                <div className="mt-4 space-y-3">
                  {interactionResult.interactions.map((item) => (
                    <article
                      className="rounded-lg border border-slate-200 p-3 dark:border-slate-800"
                      key={`${item.drugs.join('-')}-${item.severity}`}
                    >
                      <p className="text-sm font-bold capitalize">{item.drugs.join(' + ')}</p>
                      <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                        {item.explanation}
                      </p>
                    </article>
                  ))}
                </div>
              )}
            </>
          )}
        </section>
      )}
    </div>
  );
}
