import { Plus, Search } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import {
  addRecentSearch,
  addToCabinet,
  searchDrugLabels,
} from '../features/medicines/medicinesSlice';

export default function DrugSearchPage() {
  const dispatch = useDispatch();
  const { searchResults, status, error, recentSearches } = useSelector((state) => state.medicines);
  const [query, setQuery] = useState('');

  useEffect(() => {
    const trimmedQuery = query.trim();

    if (trimmedQuery.length < 2) {
      return undefined;
    }

    const timer = window.setTimeout(() => {
      dispatch(searchDrugLabels(trimmedQuery));
      dispatch(addRecentSearch(trimmedQuery));
    }, 450);

    return () => window.clearTimeout(timer);
  }, [dispatch, query]);

  return (
    <div className="space-y-5">
      <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-soft dark:border-slate-800 dark:bg-slate-900">
        <p className="text-sm font-semibold text-primary-700 dark:text-primary-100">
          OpenFDA drug labels
        </p>
        <h1 className="mt-1 text-2xl font-bold">Drug Search</h1>
        <div className="relative mt-5">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            size={18}
          />
          <input
            className="h-12 w-full rounded-md border border-slate-200 bg-slate-50 pl-10 pr-3 text-sm outline-none transition focus:border-primary-500 focus:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search brand, generic name, or active ingredient"
            type="search"
          />
        </div>
        {recentSearches.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {recentSearches.map((item) => (
              <button
                className="rounded-md bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                key={item}
                onClick={() => setQuery(item)}
                type="button"
              >
                {item}
              </button>
            ))}
          </div>
        )}
      </section>

      <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-soft dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-lg font-bold">Results</h2>
          {status === 'loading' && (
            <span className="text-sm font-medium text-primary-700 dark:text-primary-100">
              Searching...
            </span>
          )}
        </div>

        {error && (
          <p className="mt-4 rounded-md bg-rose-50 px-3 py-2 text-sm text-rose-700 dark:bg-rose-500/10 dark:text-rose-100">
            {error}
          </p>
        )}

        {status !== 'loading' && query.trim().length >= 2 && searchResults.length === 0 && !error && (
          <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">
            No matching OpenFDA drug labels found.
          </p>
        )}

        <div className="mt-4 grid gap-3">
          {searchResults.map((drug) => (
            <article
              className="rounded-lg border border-slate-200 p-4 transition hover:border-primary-300 dark:border-slate-800 dark:hover:border-primary-500"
              key={`${drug.id}-${drug.brandName}`}
            >
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <Link to={`/drugs/${encodeURIComponent(drug.brandName)}`}>
                  <p className="text-lg font-bold text-ink dark:text-white">{drug.brandName}</p>
                  <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                    {drug.genericName}
                  </p>
                </Link>
                <div className="flex items-center gap-2">
                  <span className="rounded-md bg-sky-50 px-2.5 py-1 text-xs font-bold text-sky-700 dark:bg-sky-500/10 dark:text-sky-100">
                    {drug.rxOtc}
                  </span>
                  <button
                    className="grid h-9 w-9 place-items-center rounded-md bg-primary-600 text-white hover:bg-primary-700"
                    type="button"
                    aria-label="Add to cabinet"
                    onClick={() => dispatch(addToCabinet(drug))}
                  >
                    <Plus size={17} />
                  </button>
                </div>
              </div>
              {drug.manufacturer && (
                <p className="mt-2 text-xs font-medium text-slate-500 dark:text-slate-400">
                  {drug.manufacturer}
                </p>
              )}
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
