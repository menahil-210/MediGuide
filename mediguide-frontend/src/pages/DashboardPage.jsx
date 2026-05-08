import { AlertTriangle, CheckCircle2, Clock, Pill } from 'lucide-react';
import MetricCard from '../components/ui/MetricCard';

const reminders = [
  { medicine: 'Metformin', time: '08:00 PM', status: 'Due soon' },
  { medicine: 'Vitamin D3', time: 'Tomorrow', status: 'Scheduled' },
  { medicine: 'Atorvastatin', time: '10:00 PM', status: 'Refill in 6 days' },
];

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-soft dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col justify-between gap-5 md:flex-row md:items-center">
          <div>
            <p className="text-sm font-semibold text-primary-700 dark:text-primary-100">
              Patient dashboard
            </p>
            <h1 className="mt-2 text-3xl font-bold tracking-normal text-ink dark:text-white">
              Safer medicines, clearer choices.
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600 dark:text-slate-300">
              Phase 1 is wired for authentication, medicine cabinet state, alerts, wallet tracking,
              and API-driven features coming next.
            </p>
          </div>
          <button className="inline-flex h-11 items-center justify-center gap-2 rounded-md bg-primary-600 px-4 text-sm font-semibold text-white transition hover:bg-primary-700">
            <Pill size={18} />
            Add Medicine
          </button>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard label="Today's Doses" value="3" detail="1 due" />
        <MetricCard label="Active Warnings" value="0" detail="Clear" tone="blue" />
        <MetricCard label="Saved Medicines" value="6" detail="Cabinet" tone="amber" />
        <MetricCard label="Monthly Spend" value="Rs. 4,850" detail="Tracked" tone="rose" />
      </section>

      <section className="grid gap-5 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-soft dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold">Upcoming reminders</h2>
            <Clock className="text-primary-600" size={20} />
          </div>
          <div className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
            {reminders.map((item) => (
              <div key={item.medicine} className="flex items-center justify-between gap-4 py-3">
                <div>
                  <p className="font-semibold">{item.medicine}</p>
                  <p className="text-sm text-slate-500 dark:text-slate-400">{item.time}</p>
                </div>
                <span className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                  {item.status}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-soft dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold">Safety snapshot</h2>
            <CheckCircle2 className="text-primary-600" size={20} />
          </div>
          <div className="mt-5 rounded-lg border border-primary-100 bg-primary-50 p-4 dark:border-primary-500/20 dark:bg-primary-500/10">
            <p className="text-sm font-semibold text-primary-700 dark:text-primary-100">
              No urgent recall alerts
            </p>
            <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
              OpenFDA recall checks will be connected in a later phase.
            </p>
          </div>
          <div className="mt-4 flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 p-4 text-amber-800 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-100">
            <AlertTriangle className="mt-0.5 shrink-0" size={18} />
            <p className="text-sm leading-6">
              Drug interaction checks and food or alcohol cautions are reserved in the state model.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
