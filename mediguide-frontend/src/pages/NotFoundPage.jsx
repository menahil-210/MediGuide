import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <main className="grid min-h-screen place-items-center bg-slate-50 px-4 text-center dark:bg-slate-950">
      <div>
        <p className="text-sm font-semibold text-primary-700 dark:text-primary-100">404</p>
        <h1 className="mt-2 text-3xl font-bold text-ink dark:text-white">Page not found</h1>
        <Link className="mt-5 inline-flex text-sm font-semibold text-primary-700" to="/">
          Return to dashboard
        </Link>
      </div>
    </main>
  );
}
