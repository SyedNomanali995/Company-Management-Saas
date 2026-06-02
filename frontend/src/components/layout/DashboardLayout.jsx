import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { logoutUser } from '../../features/auth/authSlice';
import Navbar from './Navbar';
import Sidebar from './Sidebar';
import MobileBottomNav from './MobileBottomNav';

const DashboardLayout = ({ children }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const dispatch = useDispatch();
  const { user } = useAuth();
  const location = useLocation();

  const toggleMobileMenu = () => setMobileMenuOpen((prev) => !prev);
  const handleLogout = () => dispatch(logoutUser());

  return (
    <div className="flex min-h-[100dvh] flex-col bg-[radial-gradient(circle_at_top,_rgba(99,102,241,0.18),transparent_35%),radial-gradient(circle_at_bottom_right,_rgba(37,99,235,0.18),transparent_30%)] text-white">
      <Navbar
        user={user}
        onLogout={handleLogout}
        onMobileMenuToggle={toggleMobileMenu}
        currentPath={location.pathname}
      />

      <div className="mx-auto flex w-full max-w-7xl flex-1 gap-4 px-3 py-4 sm:gap-6 sm:px-4 sm:py-6 lg:grid lg:grid-cols-[260px_minmax(0,1fr)] lg:px-6 xl:grid-cols-[280px_minmax(0,1fr)]">
        <aside className="hidden lg:block lg:sticky lg:top-[5.5rem] lg:self-start">
          <Sidebar />
        </aside>

        <main className="min-w-0 flex-1 pb-[calc(4.75rem+env(safe-area-inset-bottom,0px))] lg:pb-6">
          {children}
        </main>
      </div>

      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-slate-950/80"
            onClick={toggleMobileMenu}
            aria-label="Close menu overlay"
          />
          <div className="absolute inset-y-0 left-0 flex w-[min(100%,20rem)] flex-col border-r border-slate-800 bg-slate-950 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 px-4 py-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.35em] text-slate-400">Menu</p>
                <p className="text-sm text-slate-500">All sections</p>
              </div>
              <button
                type="button"
                onClick={toggleMobileMenu}
                className="rounded-full border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-200"
              >
                Close
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-4">
              <Sidebar onLinkClick={toggleMobileMenu} className="!min-h-0 !max-w-none !rounded-2xl !border-0 !p-0 !shadow-none" />
            </div>
          </div>
        </div>
      )}

      <MobileBottomNav onOpenMenu={toggleMobileMenu} />
    </div>
  );
};

export default DashboardLayout;
