import { LogOut, Menu, Moon, Search, Sun } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { toggleTheme } from '../../features/theme/themeSlice';
import { useEffect } from 'react';
import { signOut } from '../../features/auth/authSlice';

export default function Topbar() {
  const dispatch = useDispatch();
  const mode = useSelector((state) => state.theme.mode);
  const user = useSelector((state) => state.auth.user);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', mode === 'dark');
  }, [mode]);

  return (
    <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/95 px-4 py-3 backdrop-blur dark:border-slate-800 dark:bg-slate-900/95 sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-7xl items-center gap-3">
        <button
          className="grid h-10 w-10 place-items-center rounded-md border border-slate-200 text-slate-600 dark:border-slate-700 dark:text-slate-200 lg:hidden"
          type="button"
          aria-label="Open navigation"
        >
          <Menu size={20} />
        </button>
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            size={18}
          />
          <input
            className="h-11 w-full rounded-md border border-slate-200 bg-slate-50 pl-10 pr-3 text-sm outline-none transition focus:border-primary-500 focus:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:focus:border-primary-500"
            placeholder="Search medicines, ingredients, or recalls"
            type="search"
          />
        </div>
        <button
          className="grid h-10 w-10 place-items-center rounded-md border border-slate-200 text-slate-600 transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          type="button"
          aria-label="Toggle theme"
          onClick={() => dispatch(toggleTheme())}
        >
          {mode === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
        </button>
        {user && (
          <button
            className="grid h-10 w-10 place-items-center rounded-md border border-slate-200 text-slate-600 transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            type="button"
            aria-label="Sign out"
            onClick={() => dispatch(signOut())}
          >
            <LogOut size={18} />
          </button>
        )}
      </div>
    </header>
  );
}
