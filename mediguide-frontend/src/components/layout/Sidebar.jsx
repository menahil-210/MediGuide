import {
  Activity,
  BarChart3,
  Brain,
  FileText,
  HeartPulse,
  Home,
  LogIn,
  Search,
  ShieldAlert,
  UserPlus,
} from 'lucide-react';
import { NavLink } from 'react-router-dom';
import clsx from 'clsx';
import { useSelector } from 'react-redux';

const navItems = [
  { label: 'Login', to: '/login', icon: LogIn, audience: 'guest' },
  { label: 'Sign Up', to: '/signup', icon: UserPlus, audience: 'guest' },
  { label: 'Dashboard', to: '/', icon: Home, roles: ['patient', 'caregiver', 'admin'] },
  { label: 'Health Profile', to: '/profile', icon: HeartPulse, roles: ['patient', 'caregiver'] },
  { label: 'Drug Search', to: '/drugs', icon: Search, roles: ['patient', 'caregiver', 'admin'] },
  {
    label: 'Interaction Check',
    to: '/interactions',
    icon: ShieldAlert,
    roles: ['patient', 'caregiver', 'admin'],
  },
  { label: 'AI Assistant', to: '/ai', icon: Brain, roles: ['patient', 'caregiver'] },
  { label: 'Reports & Finance', to: '/reports', icon: FileText, roles: ['patient', 'caregiver'] },
  { label: 'Admin Dashboard', to: '/admin', icon: BarChart3, roles: ['admin'] },
];

export default function Sidebar() {
  const { accessToken, role } = useSelector((state) => state.auth);
  const visibleItems = navItems.filter((item) => {
    if (item.audience === 'guest') return !accessToken;
    return accessToken && item.roles?.includes(role);
  });

  return (
    <aside className="hidden w-72 shrink-0 border-r border-slate-200 bg-white px-4 py-5 dark:border-slate-800 dark:bg-slate-900 lg:block">
      <div className="flex items-center gap-3 px-2">
        <div className="grid h-11 w-11 place-items-center rounded-lg bg-primary-600 text-white">
          <Activity size={23} />
        </div>
        <div>
          <p className="text-lg font-bold leading-tight">MediGuide</p>
          <p className="text-xs text-slate-500 dark:text-slate-400">Medicine safety hub</p>
        </div>
      </div>
      <nav className="mt-8 space-y-1">
        {visibleItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.label}
              to={item.to}
              className={({ isActive }) =>
                clsx(
                  'flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium transition',
                  isActive
                    ? 'bg-primary-50 text-primary-700 dark:bg-primary-500/15 dark:text-primary-100'
                    : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800',
                )
              }
            >
              <Icon size={18} />
              {item.label}
            </NavLink>
          );
        })}
      </nav>
    </aside>
  );
}
