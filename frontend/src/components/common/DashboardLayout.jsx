import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Briefcase, LogOut, Menu, X, ExternalLink } from 'lucide-react';
import { useDispatch } from 'react-redux';
import useAuth from '../../hooks/useAuth';
import { logout } from '../../features/auth/authSlice';
import NotificationBell from './NotificationBell';

export default function DashboardLayout({
  navItems = [],
  roleBadge = 'WORKSPACE',
  darkSidebar = false,
  headerActions = null,
  children,
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user } = useAuth();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  const sidebarTheme = darkSidebar
    ? 'bg-inverse-surface text-emerald-50 border-r border-emerald-950'
    : 'bg-[#f0f5f1] text-on-surface border-r border-outline-variant';

  const SidebarContent = () => (
    <div className="flex flex-col min-h-full justify-between">
      <div>
        <div
          className={`min-h-[72px] px-5 flex items-center justify-between border-b ${
            darkSidebar ? 'border-white/10' : 'border-outline-variant'
          }`}
        >
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-white">
              <Briefcase className="w-4 h-4" />
            </div>
            <div>
              <span
                className={`font-display text-base font-bold block leading-tight ${
                  darkSidebar ? 'text-white' : 'text-on-surface'
                }`}
              >
                HireSphere
              </span>
              <span
                className={`text-[10px] font-semibold tracking-wider uppercase ${
                  darkSidebar ? 'text-emerald-200' : 'text-primary'
                }`}
              >
                {roleBadge}
              </span>
            </div>
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label="Close navigation"
            className="lg:hidden p-1 rounded text-slate-400"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="p-4 space-y-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? darkSidebar
                        ? 'bg-primary text-white'
                        : 'bg-primary-soft text-on-primary-soft font-semibold'
                      : darkSidebar
                        ? 'text-slate-300 hover:bg-white/10 hover:text-white'
                        : 'text-on-surface-variant hover:bg-surface hover:text-on-surface'
                  }`
                }
              >
                <span className="flex items-center gap-2.5">
                  {Icon && <Icon className="w-4 h-4 shrink-0" />}
                  <span>{item.label}</span>
                </span>
                {item.badge != null && (
                  <span
                    className={`px-1.5 py-0.5 rounded-full text-[11px] font-semibold tabular-nums ${
                      darkSidebar ? 'bg-white/15 text-white' : 'bg-surface-container text-on-surface-variant'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>
      </div>

      <div
        className={`p-3 border-t space-y-1 ${darkSidebar ? 'border-white/10' : 'border-outline-variant'}`}
      >
        <Link
          to="/"
          className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
            darkSidebar
              ? 'text-slate-300 hover:bg-white/10 hover:text-white'
              : 'text-on-surface-variant hover:bg-surface hover:text-on-surface'
          }`}
        >
          <ExternalLink className="w-4 h-4" />
          <span>Public Job Board</span>
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
            darkSidebar
              ? 'text-rose-300 hover:bg-rose-500/10'
              : 'text-[#B91C1C] hover:bg-[#FEF2F2]'
          }`}
        >
          <LogOut className="w-4 h-4" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-surface">
      {/* Desktop persistent sidebar */}
      <aside className={`hidden lg:block w-64 shrink-0 sticky top-0 h-dvh overflow-y-auto ${sidebarTheme}`}>
        <SidebarContent />
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-on-surface/40" onClick={() => setMobileOpen(false)} />
          <aside className={`relative w-64 max-w-[80vw] h-full z-10 overflow-y-auto shadow-level3 ${sidebarTheme}`}>
            <SidebarContent />
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 min-h-16 lg:min-h-[72px] bg-white/95 backdrop-blur border-b border-outline-variant px-4 sm:px-6 flex items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation"
              className="lg:hidden p-2 rounded-lg border border-outline-variant text-on-surface-variant"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="hidden sm:block text-xs text-on-surface-variant">
              Signed in as <span className="font-semibold text-on-surface">{user?.name}</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {headerActions}
            <NotificationBell />
            <div className="w-8 h-8 rounded-full bg-primary text-white text-xs font-bold flex items-center justify-center uppercase">
              {user?.name?.charAt(0) || 'U'}
            </div>
          </div>
        </header>

        <main className="workspace-content flex-1 min-w-0 p-4 sm:p-6 xl:p-10 max-w-[1440px] w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
