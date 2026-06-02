import { NavLink } from 'react-router-dom';
import { MoreHorizontal } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { filterNavItems } from '../../utils/permissions';
import { MOBILE_PRIMARY_NAV } from '../../config/navigation';

const MobileBottomNav = ({ onOpenMenu }) => {
  const { user } = useAuth();
  const primaryItems = filterNavItems(MOBILE_PRIMARY_NAV, user?.role);

  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-800 bg-slate-950/95 backdrop-blur-xl lg:hidden pb-[env(safe-area-inset-bottom,0px)]">
      <div className="mx-auto grid max-w-lg grid-cols-5 gap-0.5 px-1 pt-1">
        {primaryItems.slice(0, 4).map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex flex-col items-center justify-center gap-0.5 rounded-xl px-1 py-2 text-[10px] font-medium transition ${
                  isActive ? 'bg-indigo-500/20 text-indigo-200' : 'text-slate-400 active:bg-slate-900'
                }`
              }
            >
              <Icon size={20} strokeWidth={2} />
              <span className="max-w-full truncate">{item.shortLabel}</span>
            </NavLink>
          );
        })}
        <button
          type="button"
          onClick={onOpenMenu}
          className="flex flex-col items-center justify-center gap-0.5 rounded-xl px-1 py-2 text-[10px] font-medium text-slate-400 active:bg-slate-900"
        >
          <MoreHorizontal size={20} />
          <span>More</span>
        </button>
      </div>
    </nav>
  );
};

export default MobileBottomNav;
