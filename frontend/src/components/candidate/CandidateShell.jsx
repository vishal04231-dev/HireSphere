import { LayoutDashboard, FileText, Bookmark, Calendar, UserCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import DashboardLayout from '../common/DashboardLayout';

const candidateNav = [
  { to: '/candidate/overview', label: 'Overview', icon: LayoutDashboard },
  { to: '/candidate/applications', label: 'My Applications', icon: FileText },
  { to: '/candidate/saved-jobs', label: 'Saved Jobs', icon: Bookmark },
  { to: '/candidate/interviews', label: 'Interviews', icon: Calendar },
  { to: '/candidate/profile', label: 'Profile & Resume', icon: UserCheck },
];

export default function CandidateShell({ children }) {
  return (
    <DashboardLayout
      navItems={candidateNav}
      roleBadge="CANDIDATE PORTAL"
      headerActions={
        <Link
          to="/"
          className="h-8 px-3 rounded-lg bg-primary hover:bg-primary-hover text-white text-xs font-semibold inline-flex items-center"
        >
          Find Roles
        </Link>
      }
    >
      {children}
    </DashboardLayout>
  );
}
