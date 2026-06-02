import { LogOut, Bell, Menu } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Button from '../ui/Button';
import { NAV_ITEMS } from '../../config/navigation';
import usePWAInstall from '../../hooks/usePWAInstall';

const getPageTitle = (path) => {
  const match = NAV_ITEMS.find((item) => item.path === path);
  return match?.label || 'Dashboard';
};

const Navbar = ({ user, onLogout, onMobileMenuToggle, currentPath }) => {
  const navigate = useNavigate();
  const pageTitle = getPageTitle(currentPath);
  const { canInstall, promptInstall } = usePWAInstall();

  return (
    <header className="sticky top-0 z-30 border-b border-slate-800 bg-slate-950/95 backdrop-blur-xl supports-[backdrop-filter]:bg-slate-950/80">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-3 py-3 sm:px-4 sm:py-4 lg:px-6">
        <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={onMobileMenuToggle}
            className="inline-flex shrink-0 items-center justify-center rounded-xl border border-slate-700 bg-slate-900 p-2.5 text-slate-200 lg:hidden"
            aria-label="Open menu"
          >
            <Menu size={20} />
          </button>
          <div className="min-w-0">
            <p className="truncate text-[10px] uppercase tracking-[0.25em] text-indigo-300/80 sm:text-xs sm:tracking-[0.3em]">
              Company Management
            </p>
            <h1 className="truncate text-base font-semibold text-white sm:text-lg">{pageTitle}</h1>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={() => navigate('/dashboard/notifications')}
            className="inline-flex items-center justify-center rounded-xl border border-slate-700 bg-slate-900 p-2.5 text-slate-200 sm:gap-2 sm:px-3"
            aria-label="Notifications"
          >
            <Bell size={18} />
            <span className="hidden sm:inline text-sm">Alerts</span>
          </button>
          {canInstall && (
            <Button
              type="button"
              onClick={promptInstall}
              className="inline-flex items-center justify-center rounded-xl border border-slate-700 bg-indigo-600 px-3 py-2 text-white hover:bg-indigo-500"
            >
              Install
            </Button>
          )}
          <span className="hidden max-w-[7rem] truncate rounded-xl bg-slate-800/80 px-2.5 py-2 text-xs text-slate-300 md:inline">
            {user?.fullName?.split(' ')[0] || user?.role}
          </span>
          <Button
            type="button"
            onClick={onLogout}
            className="!inline-flex !items-center !justify-center !rounded-xl !border !border-slate-700 !bg-slate-900 !px-2.5 !py-2.5 !text-slate-200 hover:!bg-slate-800 sm:!gap-2 sm:!px-3"
          >
            <LogOut size={18} />
            <span className="hidden sm:inline">Out</span>
          </Button>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
