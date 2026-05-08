export default function MetricCard({ label, value, detail, tone = 'primary' }) {
  const tones = {
    primary: 'bg-primary-50 text-primary-700 dark:bg-primary-500/15 dark:text-primary-100',
    blue: 'bg-sky-50 text-sky-700 dark:bg-sky-500/15 dark:text-sky-100',
    amber: 'bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-100',
    rose: 'bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-100',
  };

  return (
    <section className="rounded-lg border border-slate-200 bg-white p-4 shadow-soft dark:border-slate-800 dark:bg-slate-900">
      <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{label}</p>
      <div className="mt-4 flex items-end justify-between gap-3">
        <p className="text-2xl font-bold">{value}</p>
        <span className={`rounded-md px-2.5 py-1 text-xs font-semibold ${tones[tone]}`}>
          {detail}
        </span>
      </div>
    </section>
  );
}
