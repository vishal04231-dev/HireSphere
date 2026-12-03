import { Link, useNavigate } from 'react-router-dom';
import { Briefcase, LogOut, LayoutDashboard } from 'lucide-react';
import { useDispatch } from 'react-redux';
import useAuth from '../../hooks/useAuth';
import { logout } from '../../features/auth/authSlice';
import NotificationBell from './NotificationBell';

export default function PublicNavbar() {
  const { isAuthenticated, user, role } = useAuth();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const dashboardPath =
    role === 'admin'
      ? '/admin/overview'
      : role === 'recruiter'
        ? '/recruiter/overview'
        : '/candidate/overview';

  const handleLogout = () => {
    dispatch(logout());
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-white border-b border-outline-variant shadow-level1">
      <div className="min-h-16 sm:min-h-[72px] max-w-[1344px] mx-auto px-3 sm:px-8 flex items-center justify-between gap-2">
        <div className="flex items-center gap-8 shrink-0">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-7 h-7 sm:w-9 sm:h-9 rounded-xl bg-primary flex items-center justify-center text-white">
              <Briefcase className="w-4 h-4" />
            </div>
            <span className="font-display text-base sm:text-xl font-bold tracking-tight text-on-surface">
              HireSphere
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-6 text-sm">
            <Link
              to="/"
              className="font-semibold text-primary border-b-2 border-primary py-5"
            >
              Browse Jobs
            </Link>
            {isAuthenticated && (
              <Link
                to={dashboardPath}
                aria-label="Dashboard"
                className="font-medium text-on-surface-variant hover:text-on-surface transition-colors"
              >
                Dashboard
              </Link>
            )}
          </nav>
        </div>

        <div className="flex items-center gap-1 sm:gap-3">
          {isAuthenticated ? (
            <>
              <NotificationBell />
              <Link
                to={dashboardPath}
                aria-label="Dashboard"
                className="inline-flex items-center gap-1.5 min-h-9 px-2.5 sm:px-4 rounded-full bg-primary hover:bg-primary-hover text-white text-xs font-semibold transition-colors"
              >
                <LayoutDashboard className="w-3.5 h-3.5" />
                <span className="hidden sm:inline max-w-28 truncate">{user?.name?.split(' ')[0] || 'Workspace'}</span>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                title="Sign out"
                className="p-2 rounded-lg border border-outline-variant text-on-surface-variant hover:text-on-surface hover:bg-surface"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="text-xs sm:text-sm whitespace-nowrap font-semibold text-on-surface-variant hover:text-on-surface px-2 py-2"
              >
                Sign in
              </Link>
              <Link
                to="/register"
                className="min-h-9 px-2.5 sm:px-4 rounded-full bg-primary hover:bg-primary-hover text-white text-xs sm:text-sm whitespace-nowrap font-semibold inline-flex items-center justify-center transition-colors"
              >
                Get Started
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
