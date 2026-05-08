import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { loadAdminAnalytics } from '../features/admin/adminSlice';

const severityColors = {
  Safe: '#19a982',
  Minor: '#0ea5e9',
  Moderate: '#f59e0b',
  Major: '#f97316',
  Contraindicated: '#e11d48',
};

function ChartCard({ title, children }) {
  return (
    <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-soft dark:border-slate-800 dark:bg-slate-900">
      <h2 className="text-lg font-bold">{title}</h2>
      <div className="mt-4 h-72">{children}</div>
    </section>
  );
}

export default function AdminDashboardPage() {
  const dispatch = useDispatch();
  const { analytics, status, error } = useSelector((state) => state.admin);

  useEffect(() => {
    dispatch(loadAdminAnalytics());
  }, [dispatch]);

  if (status === 'loading') {
    return (
      <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-soft dark:border-slate-800 dark:bg-slate-900">
        <p className="text-sm font-semibold text-primary-700 dark:text-primary-100">
          Loading analytics...
        </p>
      </section>
    );
  }

  if (error) {
    return (
      <section className="rounded-lg border border-rose-200 bg-rose-50 p-5 text-sm text-rose-700 dark:border-rose-500/20 dark:bg-rose-500/10 dark:text-rose-100">
        {error}
      </section>
    );
  }

  if (!analytics) return null;

  return (
    <div className="space-y-5">
      <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-soft dark:border-slate-800 dark:bg-slate-900">
        <p className="text-sm font-semibold text-primary-700 dark:text-primary-100">
          admin.mediguide.pk
        </p>
        <h1 className="mt-1 text-2xl font-bold">Admin Analytics Dashboard</h1>
      </section>

      <div className="grid gap-5 xl:grid-cols-2">
        <ChartCard title="Most Searched Drugs">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={analytics.mostSearchedDrugs}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="drug" />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="searches" fill="#19a982" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Interaction Severity Distribution">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={analytics.interactionSeverityDistribution}
                dataKey="count"
                nameKey="severity"
                outerRadius={95}
                label
              >
                {analytics.interactionSeverityDistribution.map((entry) => (
                  <Cell key={entry.severity} fill={severityColors[entry.severity]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="User Growth Over Time">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={analytics.userGrowth}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Line type="monotone" dataKey="users" stroke="#19a982" strokeWidth={3} />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>

        <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-soft dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-lg font-bold">Recall Alert Triggers</h2>
          <div className="mt-4 overflow-hidden rounded-lg border border-slate-200 dark:border-slate-800">
            {analytics.recallAlertTriggers.map((row) => (
              <div
                className="grid gap-2 border-b border-slate-200 p-3 text-sm last:border-b-0 dark:border-slate-800 md:grid-cols-[1fr_90px_140px_1fr]"
                key={`${row.drug}-${row.status}`}
              >
                <span className="font-bold">{row.drug}</span>
                <span>{row.recallCount}</span>
                <span>{new Date(row.lastChecked).toLocaleDateString()}</span>
                <span className="text-slate-500 dark:text-slate-400">{row.status}</span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
