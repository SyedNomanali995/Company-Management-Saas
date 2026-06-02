import { NavLink } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { filterNavItems } from '../../utils/permissions';
import { NAV_ITEMS } from '../../config/navigation';

const Sidebar = ({ onLinkClick, className = '' }) => {
  const { user } = useAuth();
  const visibleItems = filterNavItems(NAV_ITEMS, user?.role);

  return (
    <aside
      className={`flex w-full flex-col rounded-2xl border border-slate-800 bg-slate-950/95 p-4 shadow-2xl sm:rounded-[2rem] sm:p-5 lg:sticky lg:top-24 lg:max-h-[calc(100dvh-7rem)] lg:overflow-y-auto ${className}`}
    >
      <div className="mb-4 space-y-1">
        <p className="text-xs uppercase tracking-[0.35em] text-slate-500">Navigation</p>
        <h2 className="text-lg font-semibold text-white sm:text-xl">Workspace</h2>
        <p className="text-xs text-slate-500">{user?.role}</p>
      </div>
      <nav className="flex flex-col gap-1">
        {visibleItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={onLinkClick}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-2xl px-3 py-2.5 text-sm transition sm:rounded-3xl sm:px-4 sm:py-3 ${
                  isActive ? 'bg-indigo-500/20 text-white ring-1 ring-indigo-500/30' : 'text-slate-300 hover:bg-slate-800/80'
                }`
              }
            >
              <Icon size={18} className="shrink-0" />
              <span className="truncate">{item.label}</span>
            </NavLink>
          );
        })}
      </nav>
    </aside>
  );
};

export default Sidebar;
